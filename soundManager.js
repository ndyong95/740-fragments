/**
 * soundManager.js
 * 「7시 40분의 조각들」 통합 오디오 엔진 (v2: 레이어 볼륨 밸런스 + 0.8초 크로스페이드 + 영상 덕킹)
 * - 레이어별 기본 볼륨: BGM(0.35), 빗소리 환경음(0.22), 효과음 SFX(0.75, 열쇠 단서 0.85)
 * - 스테이지 전환 시 0.8초(800ms) 부드러운 크로스페이드
 * - Stage 2 정전 시 BGM 즉시 0 차단 & 빗소리만 유지
 * - 영상 재생 시 BGM 자연스러운 볼륨 덕킹(0.35 -> 0.08) 후 종료 시 복귀
 * - GamePix 검수 대응: pauseAll() / resumeAll()
 */
(function (global) {
  'use strict';

  const AUDIO_BASE = 'assets/audio/';

  // Web Audio API 폴백 합성음 (오디오 파일이 아직 없을 때도 깔끔하게 동작)
  const SynthFallback = {
    ctx: null,
    ensureCtx: function () {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },
    tone: function (freq, duration, type, volume, delay) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    play: function (name) {
      if (name === 'click') {
        this.tone(520, 0.06, 'triangle', 0.06);
      } else if (name === 'msg') {
        this.tone(740, 0.08, 'sine', 0.06, 0);
        this.tone(987, 0.1, 'sine', 0.06, 0.08);
      } else if (name === 'lock' || name === 'success') {
        this.tone(523.25, 0.11, 'sine', 0.08, 0);
        this.tone(659.25, 0.13, 'sine', 0.08, 0.09);
        this.tone(783.99, 0.2, 'sine', 0.09, 0.18);
      } else if (name === 'error') {
        this.tone(220, 0.11, 'sawtooth', 0.05, 0);
        this.tone(180, 0.15, 'sawtooth', 0.05, 0.1);
      } else if (name === 'blackout') {
        // 아주 작고 부드러운 차단기 스위치 '톡' 소리 (열쇠·충돌음 방해 X)
        this.tone(420, 0.03, 'triangle', 0.016, 0);
        this.tone(240, 0.04, 'sine', 0.014, 0.025);
      } else if (name === 'bump') {
        // 정전 중 누군가와 어깨를 퍽 부딪히는 묵직한 저음 타격음
        this.tone(130, 0.14, 'triangle', 0.22, 0);
        this.tone(68, 0.2, 'sine', 0.26, 0.01);
      } else if (name === 'keys') {
        this.tone(1480, 0.08, 'sine', 0.06, 0);
        this.tone(1760, 0.09, 'sine', 0.06, 0.08);
        this.tone(1568, 0.11, 'sine', 0.06, 0.17);
      } else if (name === 'board') {
        this.tone(440, 0.06, 'square', 0.04, 0);
        this.tone(880, 0.18, 'sine', 0.07, 0.07);
      } else if (name === 'train') {
        this.tone(329.63, 0.45, 'sine', 0.06, 0);
        this.tone(415.3, 0.55, 'sine', 0.06, 0.12);
        this.tone(659.25, 0.7, 'sine', 0.05, 0.28);
      }
    }
  };

  const BGM_FILE_MAP = {
    bgm_stage1: 'bgm_stage1_the_light_at_four.mp3',
    bgm_stage2: 'bgm_stage2_cold_coffee_at_three.mp3',
    bgm_stage3: 'bgm_stage3_platform_seven_forty.mp3',
    bgm_ending: 'bgm_ending_platform_after_rain.mp3'
  };

  const SFX_FILE_MAP = {
    click: 'sfx_click.mp3',
    page: 'sfx_page.mp3',
    clue: 'sfx_clue.mp3',
    door: 'sfx_door.mp3',
    clock: 'sfx_clock.mp3',
    keys: 'sfx_keys.mp3',
    bump: 'sfx_bump.mp3',
    train: 'sfx_train2.mp3',
    // 기존 이벤트 키 별칭 매핑
    msg: 'sfx_page.mp3',
    lock: 'sfx_clue.mp3',
    success: 'sfx_clue.mp3',
    board: 'sfx_clock.mp3'
  };

  const SoundManager = {
    muted: false,
    unlocked: false,
    pausedByAd: false,
    duckedByVideo: false,

    // 레이어별 밸런스 볼륨 (BGM 0.45 / 빗소리 0.25 / 효과음 0.75)
    bgmTargetVolume: 0.45,
    bgmDuckVolume: 0.1,
    rainTargetVolume: 0.25,
    sfxTargetVolume: 0.75,
    crossfadeMs: 800,

    bgmAudio: null,
    outgoingBgmAudio: null,
    currentBgmKey: null,
    fadeTimers: [],

    rainAudio: null,
    rainActive: false,

    activeVideoEl: null,
    activeSfxList: [],
    missingFiles: {},

    _clearFadeTimers: function () {
      this.fadeTimers.forEach(function (id) { clearInterval(id); });
      this.fadeTimers = [];
    },

    _getCurrentBgmGoal: function () {
      return this.duckedByVideo ? this.bgmDuckVolume : this.bgmTargetVolume;
    },

    /**
     * 첫 사용자 클릭 시 오디오 컨텍스트 잠금 해제
     */
    unlock: function () {
      if (this.unlocked) return;
      this.unlocked = true;
      SynthFallback.ensureCtx();
      if (this.currentBgmKey && this.bgmAudio && !this.muted && !this.pausedByAd) {
        this.bgmAudio.volume = this._getCurrentBgmGoal();
        this.bgmAudio.play().catch(function () {});
      }
      if (this.rainActive && this.rainAudio && !this.muted && !this.pausedByAd) {
        this.rainAudio.volume = this.rainTargetVolume;
        this.rainAudio.play().catch(function () {});
      }
    },

    /**
     * BGM 0.8초 부드러운 크로스페이드 전환
     */
    playBgm: function (bgmKey) {
      if (!bgmKey) return;
      if (this.currentBgmKey === bgmKey && this.bgmAudio) {
        if (!this.muted && !this.pausedByAd && this.bgmAudio.paused && this.unlocked) {
          this.bgmAudio.volume = this._getCurrentBgmGoal();
          this.bgmAudio.play().catch(function () {});
        }
        return;
      }

      const self = this;
      const bgmFile = BGM_FILE_MAP[bgmKey] || (bgmKey + '.mp3');
      const src = AUDIO_BASE + bgmFile;
      this.currentBgmKey = bgmKey;

      if (this.missingFiles[src]) return;

      this._clearFadeTimers();

      // 기존 트랙이 있으면 0.8초 페이드아웃(크로스페이드)
      const prevAudio = this.bgmAudio;
      if (prevAudio) {
        if (this.outgoingBgmAudio && this.outgoingBgmAudio !== prevAudio) {
          this.outgoingBgmAudio.pause();
        }
        this.outgoingBgmAudio = prevAudio;
        this._fadeVolume(prevAudio, 0, this.crossfadeMs, function () {
          prevAudio.pause();
          if (self.outgoingBgmAudio === prevAudio) self.outgoingBgmAudio = null;
        });
      }

      const nextAudio = new Audio(src);
      nextAudio.loop = true;
      nextAudio.volume = 0;
      nextAudio.muted = this.muted;
      nextAudio.addEventListener('error', function () {
        self.missingFiles[src] = true;
      });
      this.bgmAudio = nextAudio;

      if (!this.pausedByAd && this.unlocked) {
        nextAudio.play().then(function () {
          self._fadeVolume(nextAudio, self._getCurrentBgmGoal(), self.crossfadeMs);
        }).catch(function () {});
      }
    },

    /**
     * Stage 2 정전 연출: BGM 즉시 0으로 뚝 끊고 빗소리만 유지
     */
    cutBgmImmediate: function () {
      this._clearFadeTimers();
      if (this.outgoingBgmAudio) {
        this.outgoingBgmAudio.pause();
        this.outgoingBgmAudio = null;
      }
      if (this.bgmAudio) {
        this.bgmAudio.pause();
        this.bgmAudio.volume = 0;
      }
      this.currentBgmKey = null;
    },

    /**
     * 환경음(빗소리 amb_rain.mp3, 기본 0.22) 제어
     */
    setRainAmbient: function (active) {
      const self = this;
      this.rainActive = Boolean(active);
      const src = AUDIO_BASE + 'amb_rain.mp3';

      if (!active) {
        if (this.rainAudio) {
          this.rainAudio.pause();
        }
        return;
      }

      if (this.missingFiles[src]) return;

      if (!this.rainAudio) {
        const audio = new Audio(src);
        audio.loop = true;
        audio.volume = this.rainTargetVolume;
        audio.muted = this.muted;
        audio.addEventListener('error', function () {
          self.missingFiles[src] = true;
        });
        this.rainAudio = audio;
      }

      if (!this.pausedByAd && this.unlocked) {
        this.rainAudio.volume = this.rainTargetVolume;
        this.rainAudio.muted = this.muted;
        this.rainAudio.play().catch(function () {});
      }
    },

    /**
     * 빗소리 환경음 볼륨 동적 조절 (예: 정전 중 열쇠 소리 부각용 0.10)
     */
    setRainVolume: function (vol) {
      if (!this.rainAudio) return;
      this.rainAudio.volume = Math.max(0, Math.min(1, vol));
    },

    /**
     * 효과음 재생 (기본 0.75, 원근 연출용 volumeOverride 지원)
     */
    playSfx: function (name, volumeOverride) {
      if (this.muted || this.pausedByAd) return;
      const targetVol = (typeof volumeOverride === 'number')
        ? Math.max(0, Math.min(1, volumeOverride))
        : this.sfxTargetVolume;
      const filename = SFX_FILE_MAP[name];
      if (!filename) {
        SynthFallback.play(name);
        return;
      }
      const src = AUDIO_BASE + filename;
      if (this.missingFiles[src]) {
        SynthFallback.play(name);
        return;
      }

      const self = this;
      const audio = new Audio(src);
      audio.loop = false;
      audio.volume = targetVol;
      const entry = { name: name, audio: audio };
      this.activeSfxList.push(entry);
      const cleanup = function () {
        self.activeSfxList = self.activeSfxList.filter(function (e) { return e !== entry; });
      };
      audio.addEventListener('ended', cleanup);
      audio.addEventListener('error', function () {
        cleanup();
        self.missingFiles[src] = true;
        SynthFallback.play(name);
      });
      audio.play().catch(function () {
        cleanup();
        SynthFallback.play(name);
      });
    },

    /**
     * 특정 효과음(예: 긴 기차 소리)을 부드럽게 페이드아웃 후 정지
     */
    fadeOutSfx: function (name, durationMs) {
      const self = this;
      const ms = durationMs || 1200;
      const targets = this.activeSfxList.filter(function (e) { return !name || e.name === name; });
      targets.forEach(function (entry) {
        if (entry.audio.paused) {
          self.activeSfxList = self.activeSfxList.filter(function (e) { return e !== entry; });
          return;
        }
        self._fadeVolume(entry.audio, 0, ms, function () {
          entry.audio.pause();
          entry.audio.currentTime = 0;
          self.activeSfxList = self.activeSfxList.filter(function (e) { return e !== entry; });
        });
      });
    },

    /**
     * 영상 등록 및 재생 시 BGM 자연스러운 덕킹(0.35 -> 0.08) / 종료 시 복귀
     */
    registerVideo: function (videoEl) {
      const self = this;
      this.activeVideoEl = videoEl;
      if (!videoEl) return;

      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('webkit-playsinline', '');
      videoEl.muted = this.muted;

      videoEl.addEventListener('play', function () {
        self.duckedByVideo = true;
        if (self.bgmAudio && !self.bgmAudio.paused) {
          self._fadeVolume(self.bgmAudio, self.bgmDuckVolume, 260);
        }
      });

      const restore = function () {
        self.duckedByVideo = false;
        if (self.bgmAudio && self.currentBgmKey && !self.muted && !self.pausedByAd) {
          if (self.bgmAudio.paused) {
            self.bgmAudio.play().catch(function () {});
          }
          self._fadeVolume(self.bgmAudio, self.bgmTargetVolume, 400);
        }
      };

      videoEl.addEventListener('pause', restore);
      videoEl.addEventListener('ended', restore);
    },

    clearVideo: function () {
      if (this.activeVideoEl) {
        this.activeVideoEl.pause();
        this.activeVideoEl = null;
      }
      if (this.duckedByVideo) {
        this.duckedByVideo = false;
        if (this.bgmAudio && this.currentBgmKey && !this.muted && !this.pausedByAd) {
          if (this.bgmAudio.paused) {
            this.bgmAudio.play().catch(function () {});
          }
          this._fadeVolume(this.bgmAudio, this.bgmTargetVolume, 350);
        }
      }
    },

    /**
     * 상단 음소거(🔊/🔇) 통합 토글 (BGM · 빗소리 · SFX · 활성 영상)
     */
    toggleMute: function () {
      this.muted = !this.muted;
      if (this.bgmAudio) this.bgmAudio.muted = this.muted;
      if (this.outgoingBgmAudio) this.outgoingBgmAudio.muted = this.muted;
      if (this.rainAudio) this.rainAudio.muted = this.muted;
      if (this.activeVideoEl) this.activeVideoEl.muted = this.muted;
      this.activeSfxList.forEach(function (e) { e.audio.muted = this.muted; }, this);
      return !this.muted;
    },

    /**
     * GamePix 광고 호출 시 전체 오디오 일시정지
     */
    pauseAll: function () {
      this.pausedByAd = true;
      if (this.bgmAudio && !this.bgmAudio.paused) this.bgmAudio.pause();
      if (this.outgoingBgmAudio && !this.outgoingBgmAudio.paused) this.outgoingBgmAudio.pause();
      if (this.rainAudio && !this.rainAudio.paused) this.rainAudio.pause();
      if (this.activeVideoEl && !this.activeVideoEl.paused) this.activeVideoEl.pause();
      this.activeSfxList.forEach(function (e) {
        if (!e.audio.paused) e.audio.pause();
      });
    },

    /**
     * GamePix 광고 종료 후 오디오 재개
     */
    resumeAll: function () {
      this.pausedByAd = false;
      if (this.muted) return;
      if (this.bgmAudio && this.currentBgmKey) {
        this.bgmAudio.volume = this._getCurrentBgmGoal();
        this.bgmAudio.play().catch(function () {});
      }
      if (this.rainActive && this.rainAudio) {
        this.rainAudio.volume = this.rainTargetVolume;
        this.rainAudio.play().catch(function () {});
      }
    },

    _fadeVolume: function (audio, targetVol, durationMs, onDone) {
      const self = this;
      const steps = 16;
      const stepTime = Math.max(16, Math.floor(durationMs / steps));
      const startVol = audio.volume;
      const delta = (targetVol - startVol) / steps;
      let count = 0;

      const timerId = setInterval(function () {
        count += 1;
        const next = Math.max(0, Math.min(1, startVol + delta * count));
        audio.volume = next;
        if (count >= steps) {
          clearInterval(timerId);
          self.fadeTimers = self.fadeTimers.filter(function (id) { return id !== timerId; });
          audio.volume = targetVol;
          if (typeof onDone === 'function') onDone();
        }
      }, stepTime);

      this.fadeTimers.push(timerId);
    }
  };

  global.SoundManager = SoundManager;
})(window);
