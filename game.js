/**
 * game.js
 * 「7시 40분의 조각들」 1차 플레이 가능 프로토타입 코어 엔진
 */
(function (global) {
  'use strict';

  // --- 오디오 헬퍼 (SoundManager 연동) ---
  const SFX = {
    play: function (name, volumeOverride) {
      if (global.SoundManager) global.SoundManager.playSfx(name, volumeOverride);
    },
    click: function () { this.play('click'); },
    page: function () { this.play('page'); },
    clue: function () { this.play('clue'); },
    door: function () { this.play('door'); },
    clock: function () { this.play('clock'); },
    msg: function () { this.play('msg'); },
    lock: function () { this.play('lock'); },
    success: function () { this.play('success'); },
    error: function () { this.play('error'); },
    blackout: function () { this.play('blackout'); },
    bump: function (volumeOverride) { this.play('bump', volumeOverride); },
    keys: function (volumeOverride) { this.play('keys', volumeOverride); },
    board: function () { this.play('board'); },
    train: function () { this.play('train'); }
  };

  // --- 장면별 웹툰 이미지 & 짧은 영상 매핑 ---
  const SCENE_MEDIA = {
    s1_hook:     { img: 'assets/images/cut_1_1.webp' },
    s1_chat:     { img: 'assets/images/cut_1_1.webp' },
    s1_confront: { img: 'assets/images/cut_1_2.webp' },
    s1_ally:     { img: 'assets/images/cut_1_2.webp' },
    s1_lock:     { img: 'assets/images/cut_1_3.webp' },
    s1_clear:    { img: 'assets/images/cut_1_3.webp' },
    s2_arrive:   { img: 'assets/images/cut_2_2.webp' },
    s2_observe_keys: { img: 'assets/images/cut_2_2_keys.webp' },
    s2_blackout: { img: 'assets/images/cut_2_3.webp' },
    s2_bag_empty: { img: 'assets/images/cut_2_3_bag.webp' },
    s2_dohyun:   { img: 'assets/images/cut_2_2_keys.webp' },
    s2_receipt:  { img: 'assets/images/cut_2_2.webp' },
    s2_kiosk:    { img: 'assets/images/cut_2_2.webp' },
    s2_cctv:     { img: 'assets/images/cut_2_2.webp' },
    s2_confront: { img: 'assets/images/cut_2_2.webp' },
    s2_escape:   { img: 'assets/images/cut_2_4.webp' },
    s3_intro:    { img: 'assets/images/cut_3_1.webp' },
    s3_calc:     { img: 'assets/images/cut_3_1.webp' },
    s3_locker:   { img: 'assets/images/cut_3_3_closed.webp' },
    s3_ending:   { img: 'assets/images/cut_3_3.webp', video: 'assets/videos/vid_3_usb.mp4' },
    s3_finale:   { img: 'assets/images/cut_3_4.webp', video: 'assets/videos/vid_3_ending.mp4' }
  };

  // 실측 % 좌표 기반 이미지 핫스팟(직접 클릭 추리) 데이터
  const HOTSPOTS = {
    s1_confront: { left: 26, top: 86, width: 13, height: 12 },   // cut_1_2.webp 김태우 운동화(파란 물감)
    s2_dohyun:   { left: 44, top: 78, width: 8,  height: 13 },   // cut_2_2_keys.webp 송도현 허리춤 열쇠 꾸러미
    s2_kiosk:    { left: 40, top: 30, width: 8.5, height: 17 }   // cut_2_3.webp 정전 중 꺼진 키오스크 화면
  };
  function detectInitialLang() {
    try {
      const p = new URLSearchParams(global.location.search);
      const q = (p.get('lang') || '').toLowerCase();
      if (q === 'en' || q === 'ko') return q;
    } catch (e) {}
    const navLang = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    return navLang.indexOf('ko') === 0 ? 'ko' : 'en';
  }

  const state = {
    lang: detectInitialLang(),
    screen: 'title', // title | game | transition | result
    sceneId: 's1_hook',
    stage: 1,
    startTime: 0,
    endTime: 0,
    hintsUsed: 0,
    totalWrong: 0,
    puzzleWrongCount: 0,
    hintRevealedForScene: false,
    errorText: '',
    clues: [],
    dialogueLog: [],
    loggedKeys: {},
    // Stage 2 CCTV 프레임
    cctvFrameIdx: 0,
    // Stage 3 공간 순환 루프 상태
    loopLoc: 'end',
    loopVisits: { end: 0, bench: 0, gate: 0 },
    loopDiscovered: { end: false, bench: false, gate: false },
    loopCount: 1,
    loopFogActive: false,
    // Stage 3 전광판 7:41 전환 여부
    boardMoved741: false,
    // 전환 대기 타겟
    pendingTransition: null,
    // 현재 패널에 로드된 미디어 캐시
    loadedMediaKey: '',
    // 객관식 선택지 셔플 순서 캐시 (정답 2번 쏠림 방지)
    choiceOrders: {},
    // 같은 씬 재렌더링 시 말풍선 불필요한 깜박임 방지
    lastBubbleSig: '',
    // 정전 연출 타이머 & 대사 지연 표시 여부
    blackoutTimers: [],
    blackoutTextReady: false,
    // 웹툰 효과음(의성어) 오버레이 타이머
    sfxTimers: [],
    finaleTimer: null,
    // 이미지 핫스팟 조사 모드 상태
    inspectActive: false,
    inspectFound: false,
    // 영수증 2곳 모두 찾기 진행 상태
    receiptFound: { date: false, total: false }
  };

  // --- DOM 헬퍼 ---
  const $ = function (id) { return document.getElementById(id); };

  function t(path) {
    const root = global.LANG_DATA[state.lang] || global.LANG_DATA.ko;
    return path.split('.').reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : path;
    }, root);
  }

  function addClue(clueId) {
    if (state.clues.indexOf(clueId) === -1) {
      state.clues.push(clueId);
      updateNotebookCount();
    }
  }

  function recordDialogue(entryKey, speakerKey, textKey, stageNum) {
    if (state.loggedKeys[entryKey]) return;
    state.loggedKeys[entryKey] = true;
    state.dialogueLog.push({
      speakerKey: speakerKey,
      textKey: textKey,
      stage: stageNum || state.stage
    });
  }

  function updateNotebookCount() {
    $('clueCount').textContent = String(state.clues.length);
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.classList.add('hidden');
    }, 2200);
  }

  function formatDuration(ms) {
    const totalSec = Math.max(1, Math.floor(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  function calculateRank() {
    if (state.hintsUsed === 0 && state.totalWrong <= 2) return 'S';
    if (state.hintsUsed <= 2) return 'A';
    return 'B';
  }

  function switchScreen(screenName) {
    state.screen = screenName;
    ['screenTitle', 'screenGame', 'screenTransition', 'screenResult'].forEach(function (id) {
      $(id).classList.add('hidden');
    });
    if (screenName === 'title') $('screenTitle').classList.remove('hidden');
    if (screenName === 'game') $('screenGame').classList.remove('hidden');
    if (screenName === 'transition') $('screenTransition').classList.remove('hidden');
    if (screenName === 'result') $('screenResult').classList.remove('hidden');

    if (screenName === 'game') {
      $('btnNotebook').classList.remove('hidden');
      $('btnLog').classList.remove('hidden');
    } else {
      $('btnNotebook').classList.add('hidden');
      $('btnLog').classList.add('hidden');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    $('btnLang').textContent = t('meta.langLabel');
    document.documentElement.lang = state.lang;
  }

  function updateTopBar(clockText) {
    if (state.screen === 'title') {
      $('stageBadge').textContent = 'EP.01';
      $('clockBadge').textContent = '18:30';
      return;
    }
    $('stageBadge').textContent = t('ui.stagePrefix') + ' ' + state.stage;
    if (clockText) {
      $('clockBadge').textContent = clockText;
    }
  }

  // 웹툰 말풍선 생성 (pos: top-right | mid-right | bottom-right | top-left | mid-left | bottom-left)
  // tail: left | right | bottom-left | none | isCaption: 내레이션 명조체 캡션
  function createBubble(speakerKey, text, options) {
    const opts = (typeof options === 'boolean') ? { isVillain: options } : (options || {});
    const isCaption = Boolean(opts.isCaption || speakerKey === 'narrator');
    const pos = opts.pos || (speakerKey === 'me' ? 'bottom-right' : 'mid-right');
    const tail = isCaption ? 'none' : (opts.tail || (pos.indexOf('right') !== -1 ? 'left' : 'right'));
    const sig = state.sceneId + '|' + speakerKey + '|' + text;
    const sameAsLast = state.lastBubbleSig === sig;

    const div = document.createElement('div');
    div.className = 'speech-bubble' +
      ' pos-' + pos +
      (opts.isVillain ? ' villain' : '') +
      (isCaption ? ' is-caption' : '') +
      (opts.isReact ? ' is-react' : '') +
      (sameAsLast ? ' no-anim' : '') +
      (tail !== 'none' ? ' tail-' + tail : '');
    const sp = document.createElement('div');
    sp.className = 'speech-speaker';
    sp.textContent = t('characters.' + speakerKey);
    const p = document.createElement('p');
    p.className = 'speech-text';
    p.textContent = text;
    div.appendChild(sp);
    div.appendChild(p);
    return div;
  }

  // 오답 피드백 문자열("태우: \"...\"" 형태)에서 화자와 순수 대사 분리
  function parseFeedbackDialogue(rawText, fallbackSpeaker) {
    const trimmed = (rawText || '').trim();
    let spk = fallbackSpeaker;
    let body = trimmed;
    if (/^(태우|Taewoo)\s*:/.test(trimmed)) {
      spk = 'taewoo';
      body = trimmed.replace(/^(태우|Taewoo)\s*:\s*/, '');
    } else if (/^(정우진|Woojin)\s*:/.test(trimmed)) {
      spk = 'woojin';
      body = trimmed.replace(/^(정우진|Woojin)\s*:\s*/, '');
    }
    body = body.replace(/^"(.*)"$/, '$1');
    return { speaker: spk, text: body };
  }

  // 웹툰 패널 배경 이미지/영상 적용 (파일 미존재 시 자동 플레이스홀더 fallback)
  function applySceneMedia(sceneId) {
    const artBox = $('sceneArtBox');
    const imgEl = $('sceneBgImg');
    const vidEl = $('sceneBgVideo');

    let media = SCENE_MEDIA[sceneId] || {};
    if (sceneId === 's3_loop') {
      media = {
        img: state.loopLoc === 'end' ? 'assets/images/cut_3_1.webp' : 'assets/images/cut_3_2.webp'
      };
    }

    const mediaKey = (media.video || '') + '|' + (media.img || '');
    if (state.loadedMediaKey === mediaKey) {
      return; // 언어 전환 시 배경 이미지/영상 깜빡임 방지
    }
    state.loadedMediaKey = mediaKey;

    if (global.SoundManager) global.SoundManager.clearVideo();

    function showImageFallback(imgSrc) {
      vidEl.classList.add('hidden');
      vidEl.removeAttribute('src');
      if (!imgSrc) {
        imgEl.classList.add('hidden');
        artBox.classList.remove('has-media');
        return;
      }
      imgEl.onload = function () {
        imgEl.classList.remove('hidden');
        artBox.classList.add('has-media');
        const zoomBtn = $('btnZoomScene');
        if (zoomBtn) zoomBtn.classList.remove('hidden');
      };
      imgEl.onerror = function () {
        imgEl.classList.add('hidden');
        artBox.classList.remove('has-media');
        const zoomBtn = $('btnZoomScene');
        if (zoomBtn) zoomBtn.classList.add('hidden');
      };
      imgEl.src = imgSrc;
    }

    if (media.video) {
      imgEl.classList.add('hidden');
      vidEl.playsInline = true;
      vidEl.setAttribute('playsinline', '');
      vidEl.setAttribute('webkit-playsinline', '');
      vidEl.onloadeddata = function () {
        vidEl.classList.remove('hidden');
        artBox.classList.add('has-media');
        const zoomBtn = $('btnZoomScene');
        if (zoomBtn) zoomBtn.classList.add('hidden');
        if (global.SoundManager) global.SoundManager.registerVideo(vidEl);
        vidEl.play().catch(function () {});
      };
      vidEl.onclick = function () {
        vidEl.currentTime = 0;
        vidEl.play().catch(function () {});
      };
      vidEl.onerror = function () {
        showImageFallback(media.img);
      };
      vidEl.loop = false;
      vidEl.src = media.video;
      vidEl.load();
    } else {
      showImageFallback(media.img);
    }
  }

  // 웹툰 효과음(의성어) 한·영 문자열 최소 헬퍼 (lang.js 기존 대사 무변경)
  function getSfxWord(key) {
    const isEn = state.lang === 'en';
    const map = {
      jingle_soft: isEn ? 'jingle...' : '짤랑…',
      thud: isEn ? 'THUD!' : '퍽!',
      clink: isEn ? 'CLINK!' : '짤랑!',
      click: isEn ? 'CLICK!' : '철컥!',
      clack: isEn ? 'CLACK—' : '철컥—'
    };
    return map[key] || '';
  }

  function clearSfxOverlays() {
    state.sfxTimers.forEach(clearTimeout);
    state.sfxTimers = [];
    document.querySelectorAll('.webtoon-sfx-pop').forEach(function (el) { el.remove(); });
  }

  function showWebtoonSfx(wordKey, opts) {
    const stageArt = $('sceneArtBox');
    if (!stageArt) return;
    const text = getSfxWord(wordKey);
    if (!text) return;
    const cfg = opts || {};
    const el = document.createElement('div');
    el.className = 'webtoon-sfx-pop ' + (cfg.styleClass || 'sfx-soft');
    el.textContent = text;
    el.style.left = cfg.left || '50%';
    el.style.top = cfg.top || '42%';
    if (cfg.tilt) el.style.setProperty('--sfx-tilt', cfg.tilt);
    stageArt.appendChild(el);
    const tid = setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, cfg.durationMs || 1300);
    state.sfxTimers.push(tid);
  }

  // 스테이지별 BGM 및 빗소리 환경음 자동 동기화
  function syncStageAudio(sceneId) {
    if (!global.SoundManager) return;
    if (sceneId === 's2_blackout') {
      global.SoundManager.cutBgmImmediate();
      global.SoundManager.setRainAmbient(true);
      // 정전 중에는 열쇠 소리·충돌 소리가 또렷하게 들리도록 빗소리를 0.25 -> 0.10으로 낮춤
      global.SoundManager.setRainVolume(0.10);
      SFX.blackout();
      return;
    }
    if (sceneId === 's3_finale') {
      global.SoundManager.setRainAmbient(false);
      global.SoundManager.playBgm('bgm_ending');
      return;
    }
    if (sceneId.indexOf('s1_') === 0) {
      global.SoundManager.setRainAmbient(false);
      global.SoundManager.playBgm('bgm_stage1');
    } else if (sceneId.indexOf('s2_') === 0) {
      global.SoundManager.setRainAmbient(true);
      global.SoundManager.setRainVolume(0.25);
      global.SoundManager.playBgm('bgm_stage2');
    } else if (sceneId.indexOf('s3_') === 0) {
      global.SoundManager.setRainAmbient(true);
      global.SoundManager.setRainVolume(0.25);
      global.SoundManager.playBgm('bgm_stage3');
    }
  }

  function resetPuzzleLocalState() {
    state.puzzleWrongCount = 0;
    state.hintRevealedForScene = false;
    state.errorText = '';
    state.inspectActive = false;
    state.inspectFound = false;
    state.receiptFound = { date: false, total: false };
  }

  function goToScene(sceneId) {
    resetPuzzleLocalState();
    state.sceneId = sceneId;

    if (sceneId.indexOf('s1_') === 0) state.stage = 1;
    else if (sceneId.indexOf('s2_') === 0) state.stage = 2;
    else if (sceneId.indexOf('s3_') === 0) state.stage = 3;

    // 특정 씬 진입 시 단서 자동 등록 및 효과음
    if (sceneId === 's1_hook') { addClue('fake_sms'); SFX.page(); }
    if (sceneId === 's1_chat') { addClue('group_chat'); SFX.page(); }
    if (sceneId === 's1_ally') { addClue('blue_shoe'); SFX.clue(); }
    if (sceneId === 's1_clear') addClue('original_usb');
    if (sceneId === 's2_arrive') SFX.door();
    // 이전 정전·엔딩·의성어 타이머 정리
    state.blackoutTimers.forEach(clearTimeout);
    state.blackoutTimers = [];
    if (state.finaleTimer) {
      clearTimeout(state.finaleTimer);
      state.finaleTimer = null;
    }
    clearSfxOverlays();
    state.blackoutTextReady = false;

    if (sceneId === 's2_blackout') {
      // 소리에 온전히 집중할 수 있도록:
      // 차단기 '톡'(0.00s) -> 1차 열쇠(0.55s, 멀리 0.38) -> 충돌 '퍽!'(2.15s, 볼륨 1.0 + 파일 2.0배 증폭) -> 2차 열쇠(2.75s, 가까이 1.00 반동) -> 대사 표시(4.35s)
      state.blackoutTimers.push(setTimeout(function () {
        if (state.sceneId !== 's2_blackout') return;
        SFX.keys(0.38);
        showWebtoonSfx('jingle_soft', { styleClass: 'sfx-soft', left: '54%', top: '34%', tilt: 'rotate(-8deg)' });
      }, 550));
      state.blackoutTimers.push(setTimeout(function () {
        if (state.sceneId !== 's2_blackout') return;
        SFX.bump(1.0);
        showWebtoonSfx('thud', { styleClass: 'sfx-impact', left: '28%', top: '42%', tilt: 'rotate(-11deg)' });
      }, 2150));
      state.blackoutTimers.push(setTimeout(function () {
        if (state.sceneId !== 's2_blackout') return;
        SFX.keys(1.00);
        showWebtoonSfx('clink', { styleClass: 'sfx-soft', left: '34%', top: '54%', tilt: 'rotate(7deg)' });
      }, 2750));
      state.blackoutTimers.push(setTimeout(function () {
        if (state.sceneId !== 's2_blackout') return;
        state.blackoutTextReady = true;
        document.querySelectorAll('.blackout-delayed').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }, 4350));
    }
    if (sceneId === 's2_receipt') addClue('dohyun_keys');
    if (sceneId === 's2_kiosk') addClue('mono_receipt');
    if (sceneId === 's2_cctv') {
      addClue('kiosk_slip');
      state.cctvFrameIdx = 0;
      SFX.clock();
    }
    if (sceneId === 's2_escape') { addClue('cctv_watch'); SFX.door(); }
    if (sceneId === 's3_intro') {
      SFX.clock();
      setTimeout(function () {
        if (state.sceneId === 's3_intro') SFX.keys(0.75);
      }, 650);
    }
    if (sceneId === 's3_loop') {
      state.loopLoc = 'end';
      state.loopCount = 1;
      state.loopFogActive = false;
      state.loopDiscovered = { end: false, bench: false, gate: false };
    }
    if (sceneId === 's3_locker') addClue('speed_calc');
    if (sceneId === 's3_ending') { addClue('copy_usb'); SFX.page(); }

    syncStageAudio(sceneId);

    if (sceneId === 's3_finale') {
      state.boardMoved741 = false;
      state.finaleTimer = setTimeout(function () {
        if (state.sceneId !== 's3_finale') return;
        state.boardMoved741 = true;
        SFX.board();
        showWebtoonSfx('clack', { styleClass: 'sfx-board', left: '42%', top: '26%', tilt: 'rotate(-6deg)', durationMs: 1450 });
        setTimeout(function () { SFX.train(); }, 320);
        const boardTimeEl = document.getElementById('stationBoardTime');
        if (boardTimeEl) {
          boardTimeEl.textContent = '07:41';
          boardTimeEl.classList.remove('blink');
          boardTimeEl.classList.add('moved-741');
        }
        $('clockBadge').textContent = '19:41';
      }, 950);
    }

    renderScene();
    if (sceneId === 's1_clear') {
      showWebtoonSfx('click', { styleClass: 'sfx-lock', left: '40%', top: '38%', tilt: 'rotate(-9deg)' });
    } else if (sceneId === 's3_ending') {
      showWebtoonSfx('click', { styleClass: 'sfx-lock', left: '42%', top: '34%', tilt: 'rotate(-7deg)' });
    }
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    } catch (_) {
      window.scrollTo(0, 0);
    }
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }

  // Stage 3 공간 순환 루프 방문 처리
  function visitLoopLocation(loc, silent) {
    state.loopLoc = loc;
    state.loopVisits[loc] += 1;

    // 승강장 끝은 첫 방문에 열쇠 소리 단서, 벤치와 개찰구는 2회차 방문(루프 변화) 시 단서 확정
    if (loc === 'end') {
      if (!silent) SFX.keys();
      state.loopDiscovered.end = true;
    } else if (loc === 'bench') {
      if (!silent) SFX.click();
      if (state.loopVisits.bench >= 2) {
        state.loopDiscovered.bench = true;
      }
    } else if (loc === 'gate') {
      if (!silent) SFX.click();
      if (state.loopVisits.gate >= 2) {
        state.loopDiscovered.gate = true;
      }
    }

    if (state.loopDiscovered.end && state.loopDiscovered.bench && state.loopDiscovered.gate) {
      addClue('station_loop');
    }
  }

  // 스테이지 전환 화면 + AdAdapter.showInterstitial 연동
  function openStageTransition(fromStage, toStage, targetSceneId) {
    state.pendingTransition = {
      fromStage: fromStage,
      toStage: toStage,
      targetSceneId: targetSceneId
    };
    renderTransitionScreen();
    switchScreen('transition');
  }

  function renderTransitionScreen() {
    if (!state.pendingTransition) return;
    const toStage = state.pendingTransition.toStage;
    $('transEyebrow').textContent = 'STAGE ' + toStage;
    $('transTitle').textContent = t('ui.stageTransition.to' + toStage + 'Title');
    $('transDesc').textContent = t('ui.stageTransition.to' + toStage + 'Desc');
    $('btnTransGo').textContent = t('ui.stageTransition.to' + toStage + 'Btn');

    // Stage 1->2 전환 시 카페 외관(cut_2_1.webp), Stage 2->3 전환 시 기차역(cut_3_1.webp) 표시
    const artWrap = $('transArtWrap');
    const artImg = $('transBgImg');
    if (artWrap && artImg) {
      const imgSrc = toStage === 2 ? 'assets/images/cut_2_1.webp' : (toStage === 3 ? 'assets/images/cut_3_1.webp' : '');
      if (imgSrc) {
        artImg.onload = function () { artWrap.classList.remove('hidden'); };
        artImg.onerror = function () { artWrap.classList.add('hidden'); };
        artImg.src = imgSrc;
      } else {
        artWrap.classList.add('hidden');
      }
    }
  }

  // 공통 힌트 블록 렌더링 (2회 오답 시 강조 반짝임; 오답 반응은 이미지 말풍선으로 자연스럽게 표시)
  function appendHintBlock(container, puzzleId, hintText) {
    if (state.hintRevealedForScene) {
      const box = document.createElement('div');
      box.className = 'hint-box';
      box.textContent = '💡 ' + hintText;
      container.appendChild(box);
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hint-btn' + (state.puzzleWrongCount >= 2 ? ' highlight-pulse' : '');
    btn.textContent = '💡 ' + t('ui.hintBtn');
    btn.addEventListener('click', function () {
      SFX.click();
      global.AdAdapter.showRewardedHint('stage' + state.stage, puzzleId, function () {
        state.hintsUsed += 1;
        state.hintRevealedForScene = true;
        renderScene();
      });
    });
    container.appendChild(btn);
  }

  // 이미지 위 단서 직접 클릭(Hotspot) 추리 공통 렌더러
  function renderHotspotPuzzle(sceneId, dialogueArea, interArea, stageArt, opts) {
    const hs = HOTSPOTS[sceneId];
    if (!hs) return;

    // 1) 아직 조사 모드에 진입 전이면: (선택적 혼잣말 캡션 +) 대사 말풍선 + [🔍 그림에서 단서 찾기] 버튼 표시
    if (!state.inspectActive && !state.inspectFound) {
      if (opts.thought) {
        const stack = document.createElement('div');
        stack.className = 'bubble-stack-right';
        const tb = createBubble(opts.speaker, opts.thought, { isVillain: opts.bubbleOpts && opts.bubbleOpts.isVillain, isCaption: true, tail: 'none' });
        tb.classList.add('stack-other');
        const db = createBubble(opts.speaker, opts.dialogue, opts.bubbleOpts);
        db.classList.add('stack-other');
        stack.appendChild(tb);
        stack.appendChild(db);
        dialogueArea.appendChild(stack);
      } else {
        dialogueArea.appendChild(createBubble(opts.speaker, opts.dialogue, opts.bubbleOpts));
      }
      const q = document.createElement('div');
      q.className = 'question-label';
      q.textContent = opts.question;
      interArea.appendChild(q);

      const enterBtn = document.createElement('button');
      enterBtn.type = 'button';
      enterBtn.className = 'primary-btn';
      enterBtn.textContent = t('ui.inspectEnterBtn');
      enterBtn.addEventListener('click', function () {
        SFX.click();
        state.inspectActive = true;
        state.errorText = '';
        renderScene();
      });
      interArea.appendChild(enterBtn);
      return;
    }

    // 2) 조사 모드 활성 (또는 발견 완료): 말풍선 숨기고 16:9 전체 이미지 노출!
    stageArt.classList.add('is-inspect');

    const banner = document.createElement('div');
    banner.className = 'inspect-banner';
    banner.textContent = state.inspectFound ? '✓ ' + (state.lang === 'en' ? 'Clue Found!' : '단서 발견!') : t('ui.inspectPrompt');
    stageArt.appendChild(banner);

    const layer = document.createElement('div');
    layer.className = 'hotspot-layer';

    // 오답(빈 공간) 클릭 시 리플 효과 + 혼잣말 피드백
    layer.addEventListener('click', function (e) {
      if (state.inspectFound) return;
      if (e.target.classList.contains('hotspot-target')) return;
      const rect = layer.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;

      const rip = document.createElement('div');
      rip.className = 'hotspot-ripple';
      rip.style.left = xPct + '%';
      rip.style.top = yPct + '%';
      layer.appendChild(rip);
      setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 580);

      SFX.error();
      state.totalWrong += 1;
      state.puzzleWrongCount += 1;
      state.errorText = opts.wrongFeedback || t('ui.inspectWrong');

      const note = $('inspectWrongNote');
      if (note) {
        note.textContent = state.errorText;
        note.classList.remove('hidden');
      }
      if (state.puzzleWrongCount >= 3) {
        const hb = interArea.querySelector('.hint-btn');
        if (hb) hb.classList.add('highlight-pulse');
      }
    });

    // 정답 영역(투명 클릭 타겟)
    const target = document.createElement('button');
    target.type = 'button';
    target.className = 'hotspot-target' + (state.inspectFound ? ' is-found' : '');
    target.style.left = hs.left + '%';
    target.style.top = hs.top + '%';
    target.style.width = hs.width + '%';
    target.style.height = hs.height + '%';
    target.setAttribute('aria-label', 'Inspect clue');
    target.addEventListener('click', function (e) {
      e.stopPropagation();
      if (state.inspectFound) return;
      SFX.clue();
      state.inspectFound = true;
      state.errorText = '';
      renderScene();
    });

    layer.appendChild(target);
    stageArt.appendChild(layer);

    if (state.inspectFound) {
      const box = document.createElement('div');
      box.className = 'inspect-found-box';
      box.textContent = opts.foundText;
      interArea.appendChild(box);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'primary-btn';
      nextBtn.textContent = t('ui.next');
      nextBtn.addEventListener('click', function () {
        SFX.click();
        opts.onComplete();
      });
      interArea.appendChild(nextBtn);
      return;
    }

    const wrongNote = document.createElement('div');
    wrongNote.id = 'inspectWrongNote';
    wrongNote.className = 'inspect-wrong-note' + (state.errorText ? '' : ' hidden');
    wrongNote.textContent = state.errorText || '';
    interArea.appendChild(wrongNote);

    if (state.hintRevealedForScene) {
      const hbox = document.createElement('div');
      hbox.className = 'hint-box';
      hbox.textContent = '💡 ' + opts.hint;
      interArea.appendChild(hbox);
    } else {
      const hbtn = document.createElement('button');
      hbtn.type = 'button';
      hbtn.className = 'hint-btn' + (state.puzzleWrongCount >= 3 ? ' highlight-pulse' : '');
      hbtn.textContent = '💡 ' + t('ui.hintBtn');
      hbtn.addEventListener('click', function () {
        SFX.click();
        global.AdAdapter.showRewardedHint('stage' + state.stage, sceneId, function () {
          state.hintsUsed += 1;
          state.hintRevealedForScene = true;
          renderScene();
        });
      });
      interArea.appendChild(hbtn);
    }
  }

  // 공통 객관식 퍼즐 렌더링 (퍼즐별 1회 셔플로 정답 2번 쏠림 방지)
  function getShuffledOrder(puzzleId, len) {
    if (state.choiceOrders[puzzleId] && state.choiceOrders[puzzleId].length === len) {
      return state.choiceOrders[puzzleId];
    }
    const order = [];
    for (let i = 0; i < len; i += 1) order.push(i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    state.choiceOrders[puzzleId] = order;
    return order;
  }

  function renderChoicePuzzle(container, puzzleId, questionText, choices, hintText, wrongMsg, onCorrect) {
    const q = document.createElement('div');
    q.className = 'question-label';
    q.textContent = questionText;
    container.appendChild(q);

    const order = getShuffledOrder(puzzleId, choices.length);
    order.forEach(function (idx) {
      const ch = choices[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = ch.text;
      btn.addEventListener('click', function () {
        if (ch.id === 'correct') {
          SFX.success();
          onCorrect();
        } else {
          SFX.error();
          state.totalWrong += 1;
          state.puzzleWrongCount += 1;
          state.errorText = wrongMsg || t('ui.wrongTry');
          renderScene();
        }
      });
      container.appendChild(btn);
    });

    appendHintBlock(container, puzzleId, hintText);
  }

  // Stage 2 CCTV 3초 흑백 시각 프레임 SVG (찾기 전엔 ZOOM 스포일러 숨김, 00:02 손목시계 클릭 시에만 ZOOM 07:23 공개!)
  function getCctvFrameSvg(frameIdx, showZoom) {
    if (frameIdx === 0) {
      return (
        '<svg class="cctv-visual-svg" viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#141820"/>' +
          '<rect x="0" y="175" width="480" height="95" fill="#1d222c"/>' +
          '<rect x="250" y="138" width="160" height="72" rx="10" fill="#2c3340" stroke="#4f596b" stroke-width="2"/>' +
          '<line x1="268" y1="165" x2="392" y2="165" stroke="#6c778c" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<path d="M90 270 L115 110 C122 86 155 78 182 95 L220 148 L195 270 Z" fill="#0d1016" stroke="#485264" stroke-width="2"/>' +
          '<circle cx="152" cy="64" r="24" fill="#10141c" stroke="#485264" stroke-width="2"/>' +
          '<text x="16" y="26" fill="#d0d7e3" font-family="monospace" font-size="13">CAM-02 [NIGHT IR]</text>' +
          '<text x="372" y="26" fill="#d0d7e3" font-family="monospace" font-size="13">19:22:58</text>' +
          '<line x1="0" y1="90" x2="480" y2="90" stroke="#ffffff" stroke-opacity="0.06" stroke-width="2"/>' +
          '<line x1="0" y1="190" x2="480" y2="190" stroke="#ffffff" stroke-opacity="0.06" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (frameIdx === 1) {
      const zoomInset = showZoom
        ? '<circle cx="388" cy="84" r="54" fill="#edf1f7" stroke="#7de2b8" stroke-width="2.5" stroke-dasharray="6 3"/>' +
          '<circle cx="388" cy="84" r="46" fill="#f7f9fc" stroke="#2c3545" stroke-width="2"/>' +
          '<text x="388" y="49" text-anchor="middle" fill="#2c3545" font-family="monospace" font-size="11" font-weight="bold">12</text>' +
          '<text x="424" y="88" text-anchor="middle" fill="#2c3545" font-family="monospace" font-size="11" font-weight="bold">3</text>' +
          '<text x="388" y="126" text-anchor="middle" fill="#2c3545" font-family="monospace" font-size="11" font-weight="bold">6</text>' +
          '<text x="352" y="88" text-anchor="middle" fill="#2c3545" font-family="monospace" font-size="11" font-weight="bold">9</text>' +
          '<line x1="388" y1="84" x2="371" y2="103" stroke="#121722" stroke-width="4.2" stroke-linecap="round"/>' +
          '<line x1="388" y1="84" x2="412" y2="110" stroke="#121722" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="388" cy="84" r="3.5" fill="#c94b3b"/>' +
          '<line x1="227" y1="154" x2="338" y2="104" stroke="#7de2b8" stroke-width="1.5" stroke-dasharray="5 4"/>' +
          '<rect x="348" y="142" width="80" height="20" rx="4" fill="rgba(19,22,32,0.9)" stroke="#7de2b8" stroke-width="1"/>' +
          '<text x="388" y="156" text-anchor="middle" fill="#7de2b8" font-family="monospace" font-size="11" font-weight="bold">ZOOM 07:23</text>'
        : '';
      return (
        '<svg class="cctv-visual-svg" viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="480" height="270" fill="#13171f"/>' +
          '<rect x="275" y="128" width="190" height="118" rx="14" fill="#252c38" stroke="#596478" stroke-width="2"/>' +
          '<line x1="292" y1="168" x2="450" y2="168" stroke="#8592a8" stroke-width="3" stroke-dasharray="7 4"/>' +
          '<path d="M0 105 L195 128 L188 205 L0 215 Z" fill="#1c212b" stroke="#5a6578" stroke-width="2"/>' +
          '<path d="M188 134 L256 142 C276 145 294 156 306 168 L286 190 C268 186 244 185 184 194 Z" fill="#8b95a6" stroke="#b9c3d4" stroke-width="1.5"/>' +
          '<rect x="196" y="130" width="18" height="68" rx="4" fill="#2e3542" stroke="#9aa6ba" stroke-width="1.5"/>' +
          '<circle cx="205" cy="164" r="24" fill="#e6ebf2" stroke="#1f2530" stroke-width="3"/>' +
          '<circle cx="205" cy="164" r="20" fill="none" stroke="#8d99ad" stroke-width="1"/>' +
          '<line x1="205" y1="164" x2="196" y2="174" stroke="#111620" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="205" y1="164" x2="216" y2="177" stroke="#111620" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="205" cy="164" r="2.2" fill="#111620"/>' +
          zoomInset +
          '<text x="16" y="26" fill="#d0d7e3" font-family="monospace" font-size="13">CAM-02 [NIGHT IR]</text>' +
          '<text x="16" y="44" fill="#e27d6b" font-family="monospace" font-size="11">PAUSE · 19:23:01</text>' +
        '</svg>'
      );
    }
    return (
      '<svg class="cctv-visual-svg" viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg">' +
        '<rect width="480" height="270" fill="#13171f"/>' +
        '<rect x="260" y="144" width="180" height="92" rx="12" fill="#232a36" stroke="#4f596b" stroke-width="2"/>' +
        '<path d="M278 175 Q350 190 422 175" fill="none" stroke="#8592a8" stroke-width="2.5" stroke-dasharray="6 4"/>' +
        '<path d="M40 165 L145 142 L162 178 L58 212 Z" fill="#1d232e" stroke="#5a6578" stroke-width="2"/>' +
        '<rect x="148" y="138" width="34" height="16" rx="3" fill="#7da9dc" stroke="#dce8f8" stroke-width="1.5" transform="rotate(-14 165 146)"/>' +
        '<rect x="180" y="136" width="10" height="10" fill="#d0d7e3" transform="rotate(-14 185 141)"/>' +
        '<text x="16" y="26" fill="#d0d7e3" font-family="monospace" font-size="13">CAM-02 [NIGHT IR]</text>' +
        '<text x="372" y="26" fill="#d0d7e3" font-family="monospace" font-size="13">19:23:03</text>' +
      '</svg>'
    );
  }

  // 스마트폰 프레임 래퍼 생성 (의문의 문자 / 단톡방 공용)
  function wrapInPhoneFrame(timeStr, innerHtml) {
    return (
      '<div class="phone-frame">' +
        '<div class="phone-notch"><span class="phone-speaker"></span><span class="phone-cam"></span></div>' +
        '<div class="phone-screen">' +
          '<div class="phone-statusbar"><span>' + timeStr + '</span><span>5G · 84%</span></div>' +
          innerHtml +
        '</div>' +
        '<div class="phone-home-bar"></div>' +
      '</div>'
    );
  }

  // 이소율 17:50 기록 사진 폴백 일러스트 (photo_1750.webp 미등록 시 표시 — 맑은 노을 창밖 + 이젤 위 파란 승강장 그림)
  function getPhoto1750FallbackSvg() {
    return (
      '<svg class="photo-fallback-art" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="skyClear" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#6fa3d8"/>' +
            '<stop offset="55%" stop-color="#f2b88b"/>' +
            '<stop offset="100%" stop-color="#fde3b2"/>' +
          '</linearGradient>' +
          '<linearGradient id="canvasBlue" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#2c5fa3"/>' +
            '<stop offset="70%" stop-color="#4c84c8"/>' +
            '<stop offset="100%" stop-color="#f2b876"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="320" height="240" fill="#d9c6ad"/>' +
        '<rect x="16" y="18" width="126" height="122" fill="url(#skyClear)" stroke="#6d5642" stroke-width="5"/>' +
        '<line x1="79" y1="18" x2="79" y2="140" stroke="#6d5642" stroke-width="4"/>' +
        '<line x1="16" y1="79" x2="142" y2="79" stroke="#6d5642" stroke-width="4"/>' +
        '<circle cx="48" cy="108" r="14" fill="#fff4d1" opacity="0.88"/>' +
        '<rect x="0" y="176" width="320" height="64" fill="#b48f68"/>' +
        '<line x1="205" y1="42" x2="168" y2="214" stroke="#6c4b30" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="205" y1="42" x2="246" y2="214" stroke="#6c4b30" stroke-width="7" stroke-linecap="round"/>' +
        '<line x1="158" y1="168" x2="256" y2="168" stroke="#5b3e27" stroke-width="8" stroke-linecap="round"/>' +
        '<rect x="148" y="64" width="116" height="102" fill="#f5efe2" stroke="#5b3e27" stroke-width="4"/>' +
        '<rect x="155" y="71" width="102" height="88" fill="url(#canvasBlue)"/>' +
        '<rect x="155" y="130" width="102" height="29" fill="#23375a"/>' +
        '<line x1="155" y1="145" x2="257" y2="145" stroke="#ffd27d" stroke-width="2" stroke-dasharray="5 3"/>' +
        '<circle cx="228" cy="116" r="10" fill="#ffe6a8" opacity="0.9"/>' +
        '<text x="206" y="102" text-anchor="middle" fill="#eef6ff" font-size="11" font-family="monospace" font-weight="bold">07:40</text>' +
        '<rect x="8" y="212" width="66" height="18" rx="4" fill="rgba(19,22,32,0.72)"/>' +
        '<text x="41" y="224" text-anchor="middle" fill="#f4d48c" font-size="10" font-family="monospace" font-weight="bold">17:50</text>' +
      '</svg>'
    );
  }

  function openPhotoModal(labelText, imgSrc) {
    const modal = $('photoModal');
    const body = $('photoModalBody');
    $('photoModalLabel').textContent = '17:50 · ' + (state.lang === 'en' ? 'Reference Photo' : '기록 사진');
    body.innerHTML = '';

    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = labelText;
    img.onerror = function () {
      body.innerHTML = getPhoto1750FallbackSvg() + '<div class="photo-modal-desc">' + labelText + '</div>';
    };
    body.appendChild(img);
    const cap = document.createElement('div');
    cap.className = 'photo-modal-desc';
    cap.textContent = labelText;
    body.appendChild(cap);

    modal.classList.remove('hidden');
  }

  // --- 메인 씬 렌더러 ---
  function renderScene() {
    const stageArt = $('sceneArtBox');
    const guideEl = $('sceneGuideText');
    const overlay = $('sceneOverlay');
    const clueArea = $('clueStageArea');
    const dialogueArea = $('dialogueArea');
    const interArea = $('interactionArea');

    // 이전 조사 모드 동적 요소 및 의성어 정리
    clearSfxOverlays();
    stageArt.querySelectorAll('.inspect-banner, .hotspot-layer').forEach(function (el) { el.remove(); });
    stageArt.classList.remove('is-inspect');
    stageArt.setAttribute('data-scene', state.sceneId);

    const hadMedia = stageArt.classList.contains('has-media');
    stageArt.className = 'scene-art-box' +
      (hadMedia ? ' has-media' : '') +
      (state.stage === 2 ? ' stage-2-mood' : '') +
      (state.stage === 3 ? ' stage-3-mood' : '') +
      (state.sceneId === 's3_finale' ? ' finale-warm' : '');

    applySceneMedia(state.sceneId);

    overlay.className = 'scene-overlay hidden';
    clueArea.innerHTML = '';
    clueArea.classList.add('hidden');
    dialogueArea.innerHTML = '';
    interArea.innerHTML = '';

    // 씬별 정확한 장소 라벨 표시 (예: 복도 장면에서는 'Stage 1 · 복도')
    const locKey = state.sceneId === 's3_loop' ? ('s3_loop_' + state.loopLoc) : state.sceneId;
    const locLabel = t('ui.sceneLocations.' + locKey);
    $('panelStageTag').textContent = (locLabel && locLabel !== 'ui.sceneLocations.' + locKey)
      ? locLabel
      : t('ui.stageNames.' + state.stage);

    const id = state.sceneId;

    // ==================== STAGE 1 ====================
    if (id === 's1_hook') {
      const d = t('stage1.hook');
      updateTopBar(d.timeBadge);
      guideEl.textContent = d.sceneGuide;

      // 의문의 문자 (스마트폰 프레임 UI)
      clueArea.classList.remove('hidden');
      clueArea.innerHTML = wrapInPhoneFrame(
        '18:30',
        '<div class="sms-card">' +
          '<div class="sms-header"><span>' + d.smsSender + '</span><span>' + d.smsTime + '</span></div>' +
          '<div class="sms-body">' + d.smsBody + '</div>' +
        '</div>'
      );

      // cut_1_1.webp: 이젤(중앙)·파란 물감(하단 중앙 좌측) 노출을 위해 우측 상단 칠판 여백에 배치
      dialogueArea.appendChild(createBubble(d.speaker, d.dialogue, { pos: 'top-right', tail: 'none', isCaption: true }));
      recordDialogue('s1_hook', d.speaker, 'stage1.hook.dialogue', 1);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s1_chat'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's1_chat') {
      const d = t('stage1.chat');
      updateTopBar('18:32');
      guideEl.textContent = d.sceneGuide;

      // 미술부 단톡방 (스마트폰 프레임 + 아바타 + 말풍선 + 클릭 확대 기록 사진)
      clueArea.classList.remove('hidden');
      let msgsHtml = '';
      d.messages.forEach(function (m, idx) {
        const initial = m.sender.charAt(0);
        const photoHtml = m.photoTag
          ? '<button type="button" class="chat-photo-card" id="btnChatPhoto1750">' +
              '<img class="chat-photo-img" id="imgChatPhoto1750" src="assets/images/photo_1750.webp" alt="17:50" />' +
              '<div id="fallbackChatPhoto1750" class="hidden">' + getPhoto1750FallbackSvg() + '</div>' +
              '<div class="chat-photo-caption"><span>17:50</span><span>' + (state.lang === 'en' ? 'Tap to zoom' : '눌러서 확대') + '</span></div>' +
            '</button>'
          : '';
        msgsHtml +=
          '<div class="chat-row">' +
            '<div class="chat-avatar av-' + (idx % 2) + '">' + initial + '</div>' +
            '<div class="chat-col">' +
              '<div class="chat-sender">' + m.sender + '</div>' +
              '<div class="chat-bubble-line">' +
                '<div class="chat-bubble">' + m.text + '</div>' +
                '<span class="chat-time">' + m.time + '</span>' +
              '</div>' +
              photoHtml +
            '</div>' +
          '</div>';
      });
      clueArea.innerHTML = wrapInPhoneFrame(
        '18:32',
        '<div class="chat-window">' +
          '<div class="chat-header">' + d.chatTitle + '</div>' +
          '<div class="chat-body">' + msgsHtml + '</div>' +
        '</div>'
      );

      // photo_1750.webp 미등록 시 감성 SVG 폴백 노출 + 클릭 시 확대 모달
      const photoImgEl = $('imgChatPhoto1750');
      const photoFbEl = $('fallbackChatPhoto1750');
      const photoBtnEl = $('btnChatPhoto1750');
      if (photoImgEl && photoFbEl) {
        photoImgEl.onerror = function () {
          photoImgEl.classList.add('hidden');
          photoFbEl.classList.remove('hidden');
        };
      }
      if (photoBtnEl && d.messages[0] && d.messages[0].photoTag) {
        photoBtnEl.addEventListener('click', function () {
          SFX.click();
          openPhotoModal(d.messages[0].photoTag, 'assets/images/photo_1750.webp');
        });
      }

      // cut_1_1.webp: 이젤·파란 물감을 가리지 않도록 우측 상단 칠판 여백에 배치
      dialogueArea.appendChild(createBubble(d.speaker, d.dialogue, { pos: 'top-right', tail: 'none', isCaption: true }));
      recordDialogue('s1_chat', d.speaker, 'stage1.chat.dialogue', 1);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s1_confront'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's1_confront') {
      const d = t('stage1.confront');
      updateTopBar('18:36');
      guideEl.textContent = d.sceneGuide;
      recordDialogue('s1_confront', d.speaker, 'stage1.confront.dialogue', 1);
      renderHotspotPuzzle('s1_confront', dialogueArea, interArea, stageArt, {
        speaker: d.speaker,
        dialogue: d.dialogue,
        bubbleOpts: { pos: 'mid-right', tail: 'left' },
        question: d.question,
        foundText: d.foundText,
        hint: d.hint,
        wrongFeedback: d.wrongFeedback,
        onComplete: function () { goToScene('s1_ally'); }
      });
      return;
    }

    if (id === 's1_ally') {
      const d = t('stage1.ally');
      updateTopBar('18:40');
      guideEl.textContent = d.sceneGuide;
      // cut_1_2.webp 오른쪽 복도 여백에 겹치지 않는 3마디 핑퐁 말풍선 배치
      const stack = document.createElement('div');
      stack.className = 'bubble-stack-right';
      const b1 = createBubble(d.speaker, d.dialogue, { pos: 'mid-right', tail: 'left' });
      b1.classList.add('stack-other');
      const b2 = createBubble(d.speaker2, d.dialogue2, { pos: 'mid-right', tail: 'none', isCaption: true });
      b2.classList.add('stack-me');
      const b3 = createBubble(d.speaker3, d.dialogue3, { pos: 'mid-right', tail: 'left' });
      b3.classList.add('stack-other');
      stack.appendChild(b1);
      stack.appendChild(b2);
      stack.appendChild(b3);
      dialogueArea.appendChild(stack);

      recordDialogue('s1_ally_1', d.speaker, 'stage1.ally.dialogue', 1);
      recordDialogue('s1_ally_2', d.speaker2, 'stage1.ally.dialogue2', 1);
      recordDialogue('s1_ally_3', d.speaker3, 'stage1.ally.dialogue3', 1);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s1_lock'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's1_lock') {
      const d = t('stage1.lock');
      updateTopBar('18:43');
      guideEl.textContent = d.sceneGuide;

      // 3자리 도형 자물쇠 HTML UI ([■ 6개 / ▲ 2개 / ● 3개] 순서 고정 -> 정답 740)
      clueArea.classList.remove('hidden');
      clueArea.innerHTML =
        '<div class="pouch-tag">' +
          '<div style="font-weight:800;font-size:14px;">' + d.tagTitle + '</div>' +
          '<div class="pouch-rule">' + d.ruleText + '</div>' +
          '<div class="shape-groups">' +
            '<div class="shape-cell"><div class="shape-order">1st (■)</div><div class="shape-symbols">■ ■ ■<br>■ ■ ■</div><div class="shape-count">6</div></div>' +
            '<div class="shape-cell"><div class="shape-order">2nd (▲)</div><div class="shape-symbols">▲ ▲</div><div class="shape-count">2</div></div>' +
            '<div class="shape-cell"><div class="shape-order">3rd (●)</div><div class="shape-symbols">● ● ●</div><div class="shape-count">3</div></div>' +
          '</div>' +
          '<div style="font-size:12px;color:#5c6b82;">' + d.shapesLabel + '</div>' +
        '</div>';

      // cut_1_3.webp: 중앙 액자·파우치·자물쇠·태그를 가리지 않도록 하단 좌측 여백에 배치
      const reactLock = state.errorText ? parseFeedbackDialogue(state.errorText, d.speaker) : null;
      const spkLock = reactLock ? reactLock.speaker : d.speaker;
      const txtLock = reactLock ? reactLock.text : d.dialogue;
      dialogueArea.appendChild(createBubble(spkLock, txtLock, { pos: 'bottom-left', isCaption: true, isReact: Boolean(reactLock) }));
      state.lastBubbleSig = id + '|' + spkLock + '|' + txtLock;
      recordDialogue('s1_lock', d.speaker, 'stage1.lock.dialogue', 1);

      const row = document.createElement('div');
      row.className = 'code-input-row';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.maxLength = 3;
      input.className = 'code-input';
      input.placeholder = d.inputPlaceholder;

      const submit = document.createElement('button');
      submit.type = 'button';
      submit.className = 'primary-btn';
      submit.style.width = 'auto';
      submit.style.whiteSpace = 'nowrap';
      submit.textContent = d.submitBtn;

      function tryUnlock() {
        const val = input.value.trim();
        if (val === '740') {
          SFX.lock();
          goToScene('s1_clear');
        } else {
          SFX.error();
          state.totalWrong += 1;
          state.puzzleWrongCount += 1;
          state.errorText = d.wrongFeedback;
          renderScene();
        }
      }

      submit.addEventListener('click', tryUnlock);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') tryUnlock();
      });

      row.appendChild(input);
      row.appendChild(submit);
      interArea.appendChild(row);
      appendHintBlock(interArea, 's1_lock', d.hint);
      return;
    }

    if (id === 's1_clear') {
      const d = t('stage1.clear');
      updateTopBar('18:47');
      guideEl.textContent = d.sceneGuide;
      // cut_1_3.webp: 파우치·도형 태그가 중앙에 있으므로 우측 하단 여백에 배치
      dialogueArea.appendChild(createBubble(d.speaker, d.dialogue, { pos: 'bottom-right', tail: 'none' }));
      recordDialogue('s1_clear', d.speaker, 'stage1.clear.dialogue', 1);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () {
        SFX.click();
        openStageTransition(1, 2, 's2_arrive');
      });
      interArea.appendChild(btn);
      return;
    }

    // ==================== STAGE 2 ====================
    if (id === 's2_arrive') {
      const d = t('stage2.arrive');
      updateTopBar('19:00');
      guideEl.textContent = d.sceneGuide;
      // cut_2_2.webp: 한지민(중앙·우상단 여백) -> 정우진(좌상단) -> 나(우하단 캡션) 순서로 세 사람 얼굴을 가리지 않게 배치 (순차 팝업)
      const bArr0 = createBubble(d.speaker0, d.dialogue0, { pos: 'top-right', tail: 'bottom-left' });
      const bArr1 = createBubble(d.speaker, d.dialogue, { isVillain: true, pos: 'top-left', tail: 'bottom-left' });
      const bArr2 = createBubble(d.speaker2, d.dialogue2, { pos: 'bottom-right', isCaption: true });
      bArr0.classList.add('seq-pop');
      bArr1.classList.add('seq-pop', 'seq-delay-1');
      bArr2.classList.add('seq-pop', 'seq-delay-2');
      dialogueArea.appendChild(bArr0);
      dialogueArea.appendChild(bArr1);
      dialogueArea.appendChild(bArr2);
      recordDialogue('s2_arrive_0', d.speaker0, 'stage2.arrive.dialogue0', 2);
      recordDialogue('s2_arrive_1', d.speaker, 'stage2.arrive.dialogue', 2);
      recordDialogue('s2_arrive_2', d.speaker2, 'stage2.arrive.dialogue2', 2);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s2_blackout'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's2_blackout') {
      const d = t('stage2.blackout');
      updateTopBar('19:20');
      guideEl.textContent = d.sceneGuide;
      overlay.className = 'scene-overlay blackout-fx';

      // 열쇠·충돌 사운드가 모두 끝난 뒤(3.95s) 대사와 버튼이 부드럽게 페이드인
      const b = createBubble(d.speaker, d.dialogue, { pos: 'bottom-right', isCaption: true });
      b.classList.add('blackout-delayed');
      if (state.blackoutTextReady) b.classList.add('is-visible');
      dialogueArea.appendChild(b);
      recordDialogue('s2_blackout_0', d.speaker, 'stage2.blackout.dialogue', 2);

      const btn = document.createElement('button');
      btn.className = 'primary-btn blackout-delayed' + (state.blackoutTextReady ? ' is-visible' : '');
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s2_bag_empty'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's2_bag_empty') {
      const d = t('stage2.bagEmpty');
      updateTopBar('19:25');
      guideEl.textContent = d.sceneGuide;

      // cut_2_3_bag.webp: 위->아래 읽기 순서(김태우 도난 발견 & 송도현 의심 top-left -> 송도현 해명 bottom-right, 순차 팝업)
      const bBag1 = createBubble(d.speaker, d.dialogue, { pos: 'top-left', tail: 'none' });
      const bBag2 = createBubble(d.speaker2, d.dialogue2, { pos: 'bottom-right', tail: 'none' });
      bBag1.classList.add('seq-pop');
      bBag2.classList.add('seq-pop', 'seq-delay-1');
      dialogueArea.appendChild(bBag1);
      dialogueArea.appendChild(bBag2);
      recordDialogue('s2_blackout_1', d.speaker, 'stage2.bagEmpty.dialogue', 2);
      recordDialogue('s2_blackout_2', d.speaker2, 'stage2.bagEmpty.dialogue2', 2);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s2_dohyun'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's2_dohyun') {
      const d = t('stage2.dohyunCheck');
      updateTopBar('19:25');
      guideEl.textContent = d.sceneGuide;
      recordDialogue('s2_dohyun', d.speaker, 'stage2.dohyunCheck.dialogue', 2);
      renderHotspotPuzzle('s2_dohyun', dialogueArea, interArea, stageArt, {
        speaker: d.speaker,
        dialogue: d.dialogue,
        bubbleOpts: { pos: 'top-right', tail: 'left' },
        question: d.question,
        foundText: d.foundText,
        hint: d.hint,
        wrongFeedback: d.wrongFeedback,
        onComplete: function () {
          SFX.keys(0.75);
          goToScene('s2_receipt');
        }
      });
      return;
    }

    if (id === 's2_receipt') {
      const d = t('stage2.receipt');
      updateTopBar('19:26');
      guideEl.textContent = d.sceneGuide;

      // 하이라이트 제거 + 영수증의 각 줄을 직접 클릭해 모순(결제시각 19:19:12 또는 타임세일 미적용)을 짚는 진짜 추리 UI!
      clueArea.classList.remove('hidden');
      const paper = document.createElement('div');
      paper.className = 'receipt-paper';

      function makeReceiptRow(leftText, rightText, targetKey, wrongHint) {
        const b = document.createElement('button');
        b.type = 'button';
        const isAlreadyFound = targetKey && state.receiptFound[targetKey];
        b.className = 'receipt-clickable' + (isAlreadyFound ? ' is-picked-right' : '');
        const l = document.createElement('span');
        l.textContent = (isAlreadyFound ? '✓ ' : '') + leftText;
        const r = document.createElement('span');
        r.textContent = rightText || '';
        b.appendChild(l);
        if (rightText) b.appendChild(r);
        b.addEventListener('click', function () {
          if (targetKey) {
            if (state.receiptFound[targetKey]) return;
            SFX.clue();
            state.receiptFound[targetKey] = true;
            state.errorText = '';
            if (state.receiptFound.date && state.receiptFound.total) {
              b.classList.add('is-picked-right');
              setTimeout(function () { goToScene('s2_kiosk'); }, 450);
            } else {
              renderScene();
            }
          } else {
            SFX.error();
            state.totalWrong += 1;
            state.puzzleWrongCount += 1;
            state.errorText = wrongHint || d.wrongFeedback;
            renderScene();
          }
        });
        return b;
      }

      const titleDiv = document.createElement('div');
      titleDiv.className = 'receipt-title';
      titleDiv.textContent = d.receiptHeader;
      paper.appendChild(titleDiv);

      paper.appendChild(makeReceiptRow(d.receiptDate, '', 'date'));
      d.receiptItems.forEach(function (item) {
        paper.appendChild(makeReceiptRow(item.name, item.price, '', d.wrongFeedback));
      });
      const div1 = document.createElement('div');
      div1.className = 'receipt-divider';
      paper.appendChild(div1);

      const noticeDiv = document.createElement('div');
      noticeDiv.style.cssText = 'font-size:11.5px;color:#555;padding:3px 6px;';
      noticeDiv.textContent = d.receiptNotice;
      paper.appendChild(noticeDiv);

      paper.appendChild(makeReceiptRow(d.receiptTotal, '', 'total'));

      if (d.receiptMember) {
        const div2 = document.createElement('div');
        div2.className = 'receipt-divider';
        paper.appendChild(div2);
        const memBtn = makeReceiptRow(d.receiptMember, '', '', d.wrongFeedback);
        memBtn.style.justifyContent = 'center';
        paper.appendChild(memBtn);
      }

      clueArea.appendChild(paper);

      const reactRec = state.errorText ? parseFeedbackDialogue(state.errorText, 'woojin') : null;
      if (reactRec) {
        dialogueArea.appendChild(createBubble(reactRec.speaker, reactRec.text, { pos: 'bottom-left', isVillain: reactRec.speaker === 'woojin', tail: 'none', isReact: true }));
        state.lastBubbleSig = id + '|' + reactRec.speaker + '|' + reactRec.text;
      } else {
        // 위 -> 아래 읽기 순서: 한지민(제보) -> 나(정우진에게 확인) -> 정우진(변명) 3개 말풍선 분리
        const stack = document.createElement('div');
        stack.className = 'bubble-stack-right';
        const b1 = createBubble(d.speaker, d.dialogue, { pos: 'top-right', tail: 'left' });
        b1.classList.add('stack-other');
        const b2 = createBubble(d.speaker2, d.dialogue2, { pos: 'mid-right', tail: 'none', isCaption: true });
        b2.classList.add('stack-me');
        const b3 = createBubble(d.speaker3, d.dialogue3, { isVillain: true, pos: 'bottom-right', tail: 'left' });
        b3.classList.add('stack-other');
        stack.appendChild(b1);
        stack.appendChild(b2);
        stack.appendChild(b3);
        dialogueArea.appendChild(stack);
        state.lastBubbleSig = id + '|' + d.speaker3 + '|' + d.dialogue3;
      }
      recordDialogue('s2_receipt_1', d.speaker, 'stage2.receipt.dialogue', 2);
      recordDialogue('s2_receipt_2', d.speaker2, 'stage2.receipt.dialogue2', 2);
      recordDialogue('s2_receipt_3', d.speaker3, 'stage2.receipt.dialogue3', 2);

      // 객관식 3지선다 제거 -> 영수증 2곳 직접 클릭 진행도(0/2 -> 1/2 -> 2/2) + 힌트만 표시
      const foundCnt = (state.receiptFound.date ? 1 : 0) + (state.receiptFound.total ? 1 : 0);
      const promptLabel = document.createElement('div');
      promptLabel.className = 'question-label';
      promptLabel.textContent = d.prompt + ' (' + foundCnt + '/2)';
      interArea.appendChild(promptLabel);
      appendHintBlock(interArea, 's2_receipt', d.hint);
      return;
    }

    if (id === 's2_kiosk') {
      const d = t('stage2.kiosk');
      updateTopBar('19:27');
      guideEl.textContent = d.sceneGuide;
      recordDialogue('s2_kiosk', d.speaker, 'stage2.kiosk.dialogue', 2);

      // 정우진 말풍선 1개 안에 속마음(작은 흐린 괄호체) + 대사(본문)로 깔끔히 합침 (뒤 인물 가림 최소화)
      const b = createBubble(d.speaker, d.dialogue, { isVillain: true, pos: 'top-right', tail: 'left' });
      if (d.thought) {
        const th = document.createElement('div');
        th.className = 'speech-thought';
        th.textContent = d.thought;
        const txtEl = b.querySelector('.speech-text');
        if (txtEl) b.insertBefore(th, txtEl);
      }
      dialogueArea.appendChild(b);

      // 역전재판식 증언 문장 직접 클릭 카드
      clueArea.classList.remove('hidden');
      const card = document.createElement('div');
      card.className = 'testimony-card';
      const head = document.createElement('div');
      head.className = 'testimony-head';
      head.textContent = d.testimonyTitle;
      card.appendChild(head);

      d.statements.forEach(function (st) {
        const lineBtn = document.createElement('button');
        lineBtn.type = 'button';
        lineBtn.className = 'testimony-line' + (state.inspectFound && st.id === 'correct' ? ' is-right' : '');
        lineBtn.textContent = st.text;
        lineBtn.addEventListener('click', function () {
          if (state.inspectFound) return;
          if (st.id === 'correct') {
            SFX.clue();
            state.inspectFound = true;
            state.errorText = '';
            renderScene();
          } else {
            SFX.error();
            state.totalWrong += 1;
            state.puzzleWrongCount += 1;
            state.errorText = d.wrongFeedback;
            renderScene();
          }
        });
        card.appendChild(lineBtn);
      });
      clueArea.appendChild(card);

      if (state.inspectFound) {
        const fbox = document.createElement('div');
        fbox.className = 'inspect-found-box';
        fbox.textContent = d.foundText;
        interArea.appendChild(fbox);

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'primary-btn';
        nextBtn.textContent = t('ui.next');
        nextBtn.addEventListener('click', function () { SFX.click(); goToScene('s2_cctv'); });
        interArea.appendChild(nextBtn);
      } else {
        if (state.errorText) {
          const note = document.createElement('div');
          note.className = 'inspect-wrong-note';
          note.textContent = state.errorText;
          interArea.appendChild(note);
        }
        appendHintBlock(interArea, 's2_kiosk', d.hint);
      }
      return;
    }

    if (id === 's2_cctv') {
      const d = t('stage2.cctv');
      updateTopBar('19:28');
      guideEl.textContent = d.sceneGuide;

      const curFrame = d.frames[state.cctvFrameIdx] || d.frames[0];
      clueArea.classList.remove('hidden');
      const monitor = document.createElement('div');
      monitor.className = 'cctv-monitor';
      monitor.innerHTML =
        '<div class="cctv-top"><span>● REC [BACKUP BATTERY]</span><span>' + curFrame.label + '</span></div>';

      // vid_2_cctv.mp4가 존재하면 실제 영상, 없으면 스포일러 없는 3프레임 탐색 + 00:02 손목시계 직접 클릭
      const cctvVid = document.createElement('video');
      cctvVid.className = 'cctv-video-el hidden';
      cctvVid.playsInline = true;
      cctvVid.setAttribute('playsinline', '');
      cctvVid.setAttribute('webkit-playsinline', '');
      cctvVid.loop = false;
      cctvVid.src = 'assets/videos/vid_2_cctv.mp4';

      const visualWrap = document.createElement('div');
      visualWrap.className = 'cctv-visual-wrap';
      visualWrap.style.cursor = 'crosshair';
      visualWrap.innerHTML = getCctvFrameSvg(state.cctvFrameIdx, state.inspectFound);

      // 클릭 이벤트 (00:02 프레임의 손목시계 부위 직접 클릭 -> ZOOM 07:23 확대 KO!)
      const hsLayer = document.createElement('div');
      hsLayer.className = 'hotspot-layer';
      hsLayer.addEventListener('click', function (e) {
        if (state.inspectFound) return;
        const rect = hsLayer.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;

        // 00:02 프레임 손목시계 좌표 (cx=205/480=42.7%, cy=164/270=60.7%)
        if (state.cctvFrameIdx === 1 && xPct >= 36 && xPct <= 50 && yPct >= 48 && yPct <= 74) {
          SFX.clue();
          state.inspectFound = true;
          state.errorText = '';
          renderScene();
          return;
        }

        const rip = document.createElement('div');
        rip.className = 'hotspot-ripple';
        rip.style.left = xPct + '%';
        rip.style.top = yPct + '%';
        hsLayer.appendChild(rip);
        setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 580);

        SFX.error();
        state.totalWrong += 1;
        state.puzzleWrongCount += 1;
        state.errorText = d.wrongFeedback;
        renderScene();
      });
      visualWrap.appendChild(hsLayer);

      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'cctv-replay-btn hidden';
      replayBtn.textContent = '↻ ' + t('ui.replayVideo');
      replayBtn.addEventListener('click', function () {
        SFX.click();
        cctvVid.currentTime = 0;
        cctvVid.play().catch(function () {});
      });

      cctvVid.addEventListener('loadeddata', function () {
        cctvVid.classList.remove('hidden');
        replayBtn.classList.remove('hidden');
        visualWrap.classList.add('hidden');
        if (global.SoundManager) global.SoundManager.registerVideo(cctvVid);
        cctvVid.play().catch(function () {});
      });
      cctvVid.addEventListener('click', function () {
        cctvVid.currentTime = 0;
        cctvVid.play().catch(function () {});
      });
      monitor.appendChild(cctvVid);
      monitor.appendChild(replayBtn);
      monitor.appendChild(visualWrap);

      const controls = document.createElement('div');
      controls.className = 'cctv-controls';
      d.frames.forEach(function (f, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cctv-btn' + (idx === state.cctvFrameIdx ? ' active' : '');
        b.textContent = '▶ ' + f.time;
        b.addEventListener('click', function () {
          SFX.click();
          state.cctvFrameIdx = idx;
          renderScene();
        });
        controls.appendChild(b);
      });
      monitor.appendChild(controls);
      clueArea.appendChild(monitor);

      const spkCctv = d.speaker;
      const txtCctv = d.dialogue;
      dialogueArea.appendChild(createBubble(spkCctv, txtCctv, { pos: 'top-right', tail: 'none' }));
      state.lastBubbleSig = id + '|' + spkCctv + '|' + txtCctv;
      recordDialogue('s2_cctv', d.speaker, 'stage2.cctv.dialogue', 2);

      if (state.inspectFound) {
        const fbox = document.createElement('div');
        fbox.className = 'inspect-found-box';
        fbox.textContent = d.foundText;
        interArea.appendChild(fbox);

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'primary-btn';
        nextBtn.textContent = t('ui.next');
        nextBtn.addEventListener('click', function () { SFX.click(); goToScene('s2_confront'); });
        interArea.appendChild(nextBtn);
      } else {
        const pl = document.createElement('div');
        pl.className = 'question-label';
        pl.textContent = d.prompt;
        interArea.appendChild(pl);
        if (state.errorText) {
          const note = document.createElement('div');
          note.className = 'inspect-wrong-note';
          note.textContent = state.errorText;
          interArea.appendChild(note);
        }
        appendHintBlock(interArea, 's2_cctv', d.hint);
      }
      return;
    }

    if (id === 's2_confront') {
      const d = t('stage2.confront');
      updateTopBar('19:29');
      guideEl.textContent = d.sceneGuide;
      const stack = document.createElement('div');
      stack.className = 'bubble-stack-right';
      const b1 = createBubble(d.speaker1, d.dialogue1, { isCaption: true, tail: 'none' });
      b1.classList.add('stack-me');
      const b2 = createBubble(d.speaker2, d.dialogue2, { isVillain: true, tail: 'left' });
      b2.classList.add('stack-other');
      const b3 = createBubble(d.speaker3, d.dialogue3, { tail: 'none' });
      b3.classList.add('stack-other');
      stack.appendChild(b1);
      stack.appendChild(b2);
      stack.appendChild(b3);
      dialogueArea.appendChild(stack);
      recordDialogue('s2_confront_1', d.speaker1, 'stage2.confront.dialogue1', 2);
      recordDialogue('s2_confront_2', d.speaker2, 'stage2.confront.dialogue2', 2);
      recordDialogue('s2_confront_3', d.speaker3, 'stage2.confront.dialogue3', 2);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s2_escape'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's2_escape') {
      const d = t('stage2.escape');
      updateTopBar('19:30');
      guideEl.textContent = d.sceneGuide;
      // cut_2_4.webp: 정우진(우측 뒤 도주) -> 태우(좌하단 탄식) -> 송도현(우하단 바톤 터치, 순차 팝업)
      const bEsc1 = createBubble(d.speaker, d.dialogue, { isVillain: true, pos: 'top-right', tail: 'none' });
      const bEsc2 = createBubble(d.speakerMid, d.dialogueMid, { pos: 'bottom-left', tail: 'none' });
      const bEsc3 = createBubble(d.speaker2, d.dialogue2, { pos: 'bottom-right', tail: 'left' });
      bEsc1.classList.add('seq-pop');
      bEsc2.classList.add('seq-pop', 'seq-delay-1');
      bEsc3.classList.add('seq-pop', 'seq-delay-2');
      dialogueArea.appendChild(bEsc1);
      dialogueArea.appendChild(bEsc2);
      dialogueArea.appendChild(bEsc3);
      recordDialogue('s2_escape_1', d.speaker, 'stage2.escape.dialogue', 2);
      recordDialogue('s2_escape_mid', d.speakerMid, 'stage2.escape.dialogueMid', 2);
      recordDialogue('s2_escape_2', d.speaker2, 'stage2.escape.dialogue2', 2);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () {
        SFX.click();
        openStageTransition(2, 3, 's3_intro');
      });
      interArea.appendChild(btn);
      return;
    }

    // ==================== STAGE 3 ====================
    if (id === 's3_intro') {
      const d = t('stage3.intro');
      updateTopBar('19:40');
      guideEl.textContent = d.sceneGuide;

      clueArea.classList.remove('hidden');
      clueArea.innerHTML =
        '<div class="station-board">' +
          '<div class="board-label">' + (state.boardMoved741 ? (state.lang === 'en' ? 'LAST TRAIN · ON TIME' : '막차 출발 예정 · 정상 운행') : t('stage3.loopUI.boardLabel')) + '</div>' +
          '<div class="board-time blink">07:40</div>' +
        '</div>';

      dialogueArea.appendChild(createBubble(d.speaker, d.dialogue, { pos: 'bottom-right', isCaption: true }));
      recordDialogue('s3_intro', d.speaker, 'stage3.intro.dialogue', 3);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.actionBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s3_loop'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's3_loop') {
      const ui = t('stage3.loopUI');
      const loc = state.loopLoc;
      const foundEnd = Boolean(state.loopDiscovered.end);
      const foundBench = Boolean(state.loopDiscovered.bench);
      const foundGate = Boolean(state.loopDiscovered.gate);
      const foundCount = (foundEnd ? 1 : 0) + (foundBench ? 1 : 0) + (foundGate ? 1 : 0);

      updateTopBar('19:40');
      guideEl.textContent = ui.statusHint;

      if (state.loopFogActive) {
        overlay.className = 'scene-overlay fog-loop-fx';
        state.loopFogActive = false;
      }

      // 3구역 순환 무한 루프 + 각 구역 실제 이미지 직접 클릭 추리
      stageArt.classList.add('is-inspect');

      const banner = document.createElement('div');
      banner.className = 'inspect-banner';
      banner.textContent = 'LOOP #' + state.loopCount + ' · ' + ui.locations[loc] + ' (' + foundCount + '/3)';
      stageArt.appendChild(banner);

      const layer = document.createElement('div');
      layer.className = 'hotspot-layer';

      layer.addEventListener('click', function (e) {
        if (e.target.classList.contains('hotspot-target')) return;
        const rect = layer.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const rip = document.createElement('div');
        rip.className = 'hotspot-ripple';
        rip.style.left = xPct + '%';
        rip.style.top = yPct + '%';
        layer.appendChild(rip);
        setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 580);
        SFX.error();
        state.totalWrong += 1;
        state.errorText = ui.wrongTap;
        const note = $('s3WrongNote');
        if (note) {
          note.textContent = ui.wrongTap;
          note.classList.remove('hidden');
        }
      });

      function addStationTarget(left, top, width, height, key, isFound) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotspot-target' + (isFound ? ' is-found' : '');
        btn.style.left = left + '%';
        btn.style.top = top + '%';
        btn.style.width = width + '%';
        btn.style.height = height + '%';
        btn.style.borderRadius = key === 'gate' ? '10px' : '14px';
        btn.setAttribute('aria-label', key);
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (state.loopDiscovered[key]) return;
          if (key === 'end') SFX.keys(0.85);
          else SFX.clue();
          state.loopDiscovered[key] = true;
          state.errorText = '';
          if (state.loopDiscovered.end && state.loopDiscovered.bench && state.loopDiscovered.gate) {
            addClue('station_loop');
          }
          renderScene();
        });
        layer.appendChild(btn);
      }

      if (loc === 'end') {
        // cut_3_1.webp 우측 큰 기둥 전체 영역 (실측: x 56~68%, y 16~72%)
        addStationTarget(56, 16, 12, 56, 'end', foundEnd);
      } else if (loc === 'bench') {
        // cut_3_2.webp 벤치 위 파란 리본 우산 4개 (넉넉한 터치 영역)
        addStationTarget(22, 52, 23, 44, 'bench', foundBench);
      } else if (loc === 'gate') {
        // cut_3_2.webp 개찰구 유리 게시판 포스터 (넉넉한 터치 영역)
        addStationTarget(52, 24, 23, 28, 'gate', foundGate);
      }
      stageArt.appendChild(layer);

      clueArea.classList.remove('hidden');
      let clueHtml =
        '<div class="station-board">' +
          '<div class="board-label">' + ui.boardLabel + ' · ' + ui.progressLabel + ' (' + foundCount + '/3)</div>' +
          '<div class="board-time blink">07:40</div>' +
        '</div>';

      if (state.loopMsgText) {
        clueHtml += '<div class="inspect-wrong-note" style="text-align:left;padding:8px 10px;">' + state.loopMsgText + '</div>';
      }

      // 현재 구역 가이드 (단서를 이미 찾았으면 발견 박스 표시)
      if (loc === 'end' && foundEnd) {
        clueHtml += '<div class="inspect-found-box">✓ ' + ui.endFound + '</div>';
      } else if (loc === 'bench' && foundBench) {
        clueHtml += '<div class="inspect-found-box">✓ ' + ui.umbrellaFound + '</div>';
      } else if (loc === 'gate' && foundGate) {
        clueHtml +=
          '<div class="poster-card">' +
            '<div class="poster-title">' + ui.posterTitle + '</div>' +
            '<div style="font-size:13px;">' + ui.posterBody + '</div>' +
          '</div>' +
          '<div class="inspect-found-box">✓ ' + ui.posterFound + '</div>';
      } else {
        clueHtml += '<div class="question-label">' + ui.zoneHint[loc] + '</div>';
      }
      clueArea.innerHTML = clueHtml;

      // 3구역 직접 이동 탭
      const nav = document.createElement('div');
      nav.className = 'loop-nav';
      ['end', 'bench', 'gate'].forEach(function (key) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'loop-btn' + (loc === key ? ' active' : '');
        const mark = state.loopDiscovered[key] ? ' ✓' : '';
        b.textContent = ui.locations[key] + mark;
        b.addEventListener('click', function () {
          SFX.click();
          state.loopLoc = key;
          state.loopMsgText = '';
          state.errorText = '';
          if (key === 'end') SFX.keys(0.45);
          renderScene();
          window.scrollTo(0, 0);
        });
        nav.appendChild(b);
      });
      interArea.appendChild(nav);

      const wrongNote = document.createElement('div');
      wrongNote.id = 's3WrongNote';
      wrongNote.className = 'inspect-wrong-note' + (state.errorText ? '' : ' hidden');
      wrongNote.textContent = state.errorText || '';
      interArea.appendChild(wrongNote);

      if (foundCount === 3) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'primary-btn';
        nextBtn.textContent = ui.proceedCalcBtn;
        nextBtn.addEventListener('click', function () {
          SFX.success();
          goToScene('s3_calc');
        });
        interArea.appendChild(nextBtn);
      } else {
        // 순환 이동 & 개찰구에서 미완성 시 짙은 안개 무한 루프 발동!
        const walkBtn = document.createElement('button');
        walkBtn.type = 'button';
        walkBtn.className = 'secondary-btn';
        walkBtn.textContent = loc === 'gate' ? ui.loopBackBtn : ui.nextZoneBtn;
        walkBtn.addEventListener('click', function () {
          SFX.click();
          state.errorText = '';
          if (loc === 'end') {
            state.loopLoc = 'bench';
            state.loopMsgText = '';
          } else if (loc === 'bench') {
            state.loopLoc = 'gate';
            state.loopMsgText = '';
          } else {
            // 개찰구 -> 안개 무한 루프 발동 -> 다시 승강장 끝!
            state.loopLoc = 'end';
            state.loopCount += 1;
            state.loopFogActive = true;
            state.loopMsgText = ui.loopMsg;
            SFX.keys(0.55);
          }
          renderScene();
          window.scrollTo(0, 0);
        });
        interArea.appendChild(walkBtn);
      }
      return;
    }

    if (id === 's3_calc') {
      const d = t('stage3.calc');
      updateTopBar('19:40');
      guideEl.textContent = d.sceneGuide;

      clueArea.classList.remove('hidden');
      clueArea.innerHTML = '<div class="info-banner">' + d.infoBox + '</div>';

      const reactCalc = state.errorText ? parseFeedbackDialogue(state.errorText, d.speaker) : null;
      const spkCalc = reactCalc ? reactCalc.speaker : d.speaker;
      const txtCalc = reactCalc ? reactCalc.text : d.dialogue;
      dialogueArea.appendChild(createBubble(spkCalc, txtCalc, { pos: 'bottom-right', tail: 'none', isReact: Boolean(reactCalc) }));
      state.lastBubbleSig = id + '|' + spkCalc + '|' + txtCalc;
      recordDialogue('s3_calc', d.speaker, 'stage3.calc.dialogue', 3);
      renderChoicePuzzle(interArea, 's3_calc', d.question, d.choices, d.hint, d.wrongFeedback, function () {
        goToScene('s3_locker');
      });
      return;
    }

    if (id === 's3_locker') {
      const d = t('stage3.locker');
      updateTopBar('19:40');
      guideEl.textContent = d.sceneGuide;
      const reactLocker = state.errorText ? parseFeedbackDialogue(state.errorText, d.speaker) : null;
      const spkLocker = reactLocker ? reactLocker.speaker : d.speaker;
      const txtLocker = reactLocker ? reactLocker.text : d.dialogue;
      dialogueArea.appendChild(createBubble(spkLocker, txtLocker, { pos: 'top-right', isCaption: true, isReact: Boolean(reactLocker) }));
      state.lastBubbleSig = id + '|' + spkLocker + '|' + txtLocker;
      recordDialogue('s3_locker', d.speaker, 'stage3.locker.dialogue', 3);

      const row = document.createElement('div');
      row.className = 'code-input-row';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.maxLength = 3;
      input.className = 'code-input';
      input.placeholder = d.inputPlaceholder;

      const submit = document.createElement('button');
      submit.type = 'button';
      submit.className = 'primary-btn';
      submit.style.width = 'auto';
      submit.style.whiteSpace = 'nowrap';
      submit.textContent = d.submitBtn;

      function tryLocker() {
        if (input.value.trim() === '740') {
          SFX.lock();
          goToScene('s3_ending');
        } else {
          SFX.error();
          state.totalWrong += 1;
          state.puzzleWrongCount += 1;
          state.errorText = d.wrongFeedback;
          renderScene();
        }
      }

      submit.addEventListener('click', tryLocker);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') tryLocker();
      });

      row.appendChild(input);
      row.appendChild(submit);
      interArea.appendChild(row);
      appendHintBlock(interArea, 's3_locker', d.hint);
      return;
    }

    if (id === 's3_ending') {
      const d = t('stage3.ending');
      updateTopBar('19:40');
      guideEl.textContent = d.sceneGuide;

      clueArea.classList.remove('hidden');
      clueArea.innerHTML =
        '<div class="letter-card">' +
          '<div class="letter-title">✉️ ' + d.letterTitle + '</div>' +
          '<div class="letter-body">' + d.letterBody + '</div>' +
        '</div>';

      dialogueArea.appendChild(createBubble(d.revelationSpeaker, d.revelationDialogue, { pos: 'bottom-left', tail: 'none' }));
      recordDialogue('s3_ending_letter', 'haeun', 'stage3.ending.letterBody', 3);
      recordDialogue('s3_ending_rev', d.revelationSpeaker, 'stage3.ending.revelationDialogue', 3);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.finaleBtn;
      btn.addEventListener('click', function () { SFX.click(); goToScene('s3_finale'); });
      interArea.appendChild(btn);
      return;
    }

    if (id === 's3_finale') {
      const d = t('stage3.finale');
      updateTopBar(state.boardMoved741 ? '19:41' : '19:40');
      guideEl.textContent = d.sceneGuide;

      clueArea.classList.remove('hidden');
      clueArea.innerHTML =
        '<div class="station-board">' +
          '<div class="board-label">' + (state.boardMoved741 ? (state.lang === 'en' ? 'LAST TRAIN · ON TIME' : '막차 출발 예정 · 정상 운행') : t('stage3.loopUI.boardLabel')) + '</div>' +
          '<div id="stationBoardTime" class="board-time ' + (state.boardMoved741 ? 'moved-741' : 'blink') + '">' +
            (state.boardMoved741 ? '07:41' : '07:40') +
          '</div>' +
        '</div>';

      dialogueArea.appendChild(createBubble(d.speaker, d.dialogue, { pos: 'bottom-right', isCaption: true }));
      recordDialogue('s3_finale', d.speaker, 'stage3.finale.dialogue', 3);

      const btn = document.createElement('button');
      btn.className = 'primary-btn';
      btn.textContent = d.cardBtn;
      btn.addEventListener('click', function () {
        // 결과 화면 진입 시 기차 소리·엔딩 영상은 부드럽게 줄이고, 엔딩 배경음악(bgm_ending)으로 전환
        if (global.SoundManager) {
          global.SoundManager.fadeOutSfx('train', 1200);
          global.SoundManager.clearVideo();
          global.SoundManager.setRainAmbient(false);
          global.SoundManager.playBgm('bgm_ending');
        }
        SFX.success();
        state.endTime = Date.now();
        global.AdAdapter.notifyHappyMoment();
        renderResultScreen();
        switchScreen('result');
      });
      interArea.appendChild(btn);
    }
  }

  // --- 결과 화면 & 추리 등급 카드 PNG 생성 ---
  function renderResultScreen() {
    const rank = calculateRank();
    const clearTime = formatDuration((state.endTime || Date.now()) - state.startTime);
    $('resRank').textContent = rank;
    $('resTime').textContent = clearTime;
    $('resHints').textContent = state.hintsUsed + t('result.hintUnit');
  }

  function downloadRankCardPng() {
    const canvas = $('rankCanvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const rank = calculateRank();
    const clearTime = formatDuration((state.endTime || Date.now()) - state.startTime);

    // 배경 그라데이션
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#eaf4ff');
    grad.addColorStop(1, '#fff3e6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 웹툰 패널 테두리
    ctx.strokeStyle = '#243044';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // 헤더
    ctx.fillStyle = '#285ea8';
    ctx.font = 'bold 24px Pretendard, sans-serif';
    ctx.fillText(t('meta.seriesTag'), 60, 86);

    ctx.fillStyle = '#243044';
    ctx.font = '900 42px Pretendard, sans-serif';
    ctx.fillText(t('meta.gameTitle'), 60, 144);

    // 07:41 전광판 뱃지
    ctx.fillStyle = '#1c2433';
    ctx.fillRect(w - 230, 56, 170, 62);
    ctx.fillStyle = '#8bf0c3';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('07:41', w - 198, 99);

    // 등급 배지
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(60, 190, 260, 220);
    ctx.strokeStyle = '#243044';
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 190, 260, 220);

    ctx.fillStyle = '#5c6b82';
    ctx.font = 'bold 22px Pretendard, sans-serif';
    ctx.fillText(t('result.rankLabel'), 135, 240);

    ctx.fillStyle = '#3b7dd8';
    ctx.font = '900 120px Pretendard, sans-serif';
    ctx.fillText(rank, 152, 372);

    // 통계
    ctx.fillStyle = '#243044';
    ctx.font = 'bold 26px Pretendard, sans-serif';
    ctx.fillText(t('result.timeLabel') + ':  ' + clearTime, 370, 265);
    ctx.fillText(t('result.hintLabel') + ':  ' + state.hintsUsed + t('result.hintUnit'), 370, 325);

    ctx.fillStyle = '#5c6b82';
    ctx.font = '600 20px Pretendard, sans-serif';
    ctx.fillText(t('result.episodeBadge'), 370, 395);

    const link = document.createElement('a');
    link.download = 'fragments-of-740-rank-' + rank + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function copyResultText() {
    const rank = calculateRank();
    const clearTime = formatDuration((state.endTime || Date.now()) - state.startTime);
    const text =
      '[' + t('meta.gameTitle') + '] ' + t('result.title') + '\n' +
      t('result.rankLabel') + ': ' + rank + ' | ' +
      t('result.timeLabel') + ': ' + clearTime + ' | ' +
      t('result.hintLabel') + ': ' + state.hintsUsed + t('result.hintUnit') + '\n' +
      '#7시40분의조각들 #미술부사건파일';

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(t('result.copiedToast'));
      });
    } else {
      showToast(t('result.copiedToast'));
    }
  }

  // --- 단서 수첩 모달 ---
  function renderNotebook() {
    const list = $('notebookList');
    list.innerHTML = '';
    if (state.clues.length === 0) {
      list.innerHTML = '<div class="clue-item-desc">' + t('ui.clueEmpty') + '</div>';
      return;
    }
    state.clues.forEach(function (cid) {
      const c = t('clues.' + cid);
      const item = document.createElement('div');
      item.className = 'clue-item';
      item.innerHTML =
        '<div class="clue-item-title">📌 ' + c.title + '</div>' +
        '<div class="clue-item-desc">' + c.desc + '</div>';
      list.appendChild(item);
    });
  }

  // --- 대화 기록(Log) 모달 ---
  function renderDialogueLog() {
    const list = $('logList');
    list.innerHTML = '';
    if (state.dialogueLog.length === 0) {
      list.innerHTML = '<div class="clue-item-desc">' + t('ui.logEmpty') + '</div>';
      return;
    }
    state.dialogueLog.forEach(function (entry) {
      const item = document.createElement('div');
      item.className = 'log-item';
      const head = document.createElement('div');
      head.className = 'log-item-head';

      const spk = document.createElement('span');
      spk.className = 'log-speaker spk-' + entry.speakerKey;
      spk.textContent = t('characters.' + entry.speakerKey);

      const stg = document.createElement('span');
      stg.className = 'log-stage-pill';
      stg.textContent = t('ui.stagePrefix') + ' ' + entry.stage;

      head.appendChild(spk);
      head.appendChild(stg);

      const body = document.createElement('div');
      body.className = 'log-text';
      body.textContent = t(entry.textKey);

      item.appendChild(head);
      item.appendChild(body);
      list.appendChild(item);
    });
    // 최신 대사가 보이도록 맨 아래로 자동 스크롤
    requestAnimationFrame(function () {
      list.scrollTop = list.scrollHeight;
    });
  }

  function startNewGame() {
    state.stage = 1;
    state.startTime = Date.now();
    state.endTime = 0;
    state.hintsUsed = 0;
    state.totalWrong = 0;
    state.clues = [];
    state.dialogueLog = [];
    state.loggedKeys = {};
    state.loopLoc = 'end';
    state.loopVisits = { end: 0, bench: 0, gate: 0 };
    state.loopDiscovered = { end: false, bench: false, gate: false };
    state.loopCount = 1;
    state.loopFogActive = false;
    state.loopMsgText = '';
    state.boardMoved741 = false;
    state.loadedMediaKey = '';
    state.choiceOrders = {};
    updateNotebookCount();
    switchScreen('game');
    goToScene('s1_hook');
  }

  // 타이틀 배경 이미지(cut_3_4.webp) 존재 시 자동 적용
  function initTitleArt() {
    const titleImg = $('titleBgImg');
    const titleBox = $('titleArtBox');
    const caption = $('titleArtCaption');
    if (!titleImg || !titleBox) return;
    titleImg.onload = function () {
      titleImg.classList.remove('hidden');
      titleBox.classList.add('has-media');
      if (caption) caption.classList.add('hidden');
    };
    titleImg.onerror = function () {
      titleImg.classList.add('hidden');
      titleBox.classList.remove('has-media');
    };
    if (titleImg.complete && titleImg.naturalWidth > 0) {
      titleImg.onload();
    }
  }

  // 점검/테스트용 스테이지·씬 바로가기 (?stage=2 | ?stage=3 | ?scene=s2_bag_empty)
  function applyDebugJumpFromUrl() {
    let params;
    try {
      params = new URLSearchParams(global.location.search);
    } catch (e) {
      return false;
    }
    const stageParam = params.get('stage');
    const sceneParam = params.get('scene');
    if (!stageParam && !sceneParam) return false;

    const targetScene = sceneParam || (stageParam === '2' ? 's2_arrive' : (stageParam === '3' ? 's3_intro' : 's1_hook'));
    const validStage = targetScene.indexOf('s3_') === 0 ? 3 : (targetScene.indexOf('s2_') === 0 ? 2 : 1);

    startNewGame();
    if (validStage >= 2) {
      ['fake_sms', 'group_chat', 'blue_shoe', 'original_usb'].forEach(addClue);
    }
    if (validStage >= 3) {
      ['dohyun_keys', 'mono_receipt', 'kiosk_slip', 'cctv_watch'].forEach(addClue);
    }
    state.stage = validStage;
    goToScene(targetScene);
    return true;
  }

  // --- 초기화 및 이벤트 바인딩 ---
  function init() {
    global.AdAdapter.init({ mode: 'web' });
    applyStaticI18n();
    updateTopBar('18:30');
    initTitleArt();

    // URL 파라미터(?stage=2 등)로 바로가기 점검 지원
    applyDebugJumpFromUrl();

    // 브라우저 자동재생 정책 대응: 첫 클릭과 동시에 오디오 잠금 해제
    const unlockOnce = function () {
      if (global.SoundManager) global.SoundManager.unlock();
      document.removeEventListener('pointerdown', unlockOnce);
    };
    document.addEventListener('pointerdown', unlockOnce);

    $('btnStartGame').addEventListener('click', function () {
      if (global.SoundManager) global.SoundManager.unlock();
      SFX.click();
      startNewGame();
    });

    $('btnReplay').addEventListener('click', function () {
      SFX.click();
      startNewGame();
    });

    $('btnTransGo').addEventListener('click', function () {
      if (!state.pendingTransition) return;
      const tr = state.pendingTransition;
      SFX.click();
      global.AdAdapter.showInterstitial(tr.fromStage, tr.toStage, function () {
        switchScreen('game');
        goToScene(tr.targetSceneId);
      });
    });

    $('btnLang').addEventListener('click', function () {
      SFX.click();
      state.lang = state.lang === 'ko' ? 'en' : 'ko';
      applyStaticI18n();
      if (state.screen === 'game') renderScene();
      if (state.screen === 'transition') renderTransitionScreen();
      if (state.screen === 'result') renderResultScreen();
      if (!$('notebookModal').classList.contains('hidden')) renderNotebook();
      if (!$('logModal').classList.contains('hidden')) renderDialogueLog();
    });

    $('btnSound').addEventListener('click', function () {
      const isSoundOn = global.SoundManager ? global.SoundManager.toggleMute() : true;
      const glyph = $('soundGlyph');
      if (glyph) glyph.textContent = isSoundOn ? '🔊' : '🔇';
      showToast(isSoundOn ? t('ui.soundOn') : t('ui.soundOff'));
    });

    $('btnNotebook').addEventListener('click', function () {
      SFX.page();
      renderNotebook();
      $('notebookModal').classList.remove('hidden');
    });

    $('btnCloseNotebook').addEventListener('click', function () {
      $('notebookModal').classList.add('hidden');
    });

    document.querySelector('#notebookModal .modal-backdrop').addEventListener('click', function () {
      $('notebookModal').classList.add('hidden');
    });

    $('btnLog').addEventListener('click', function () {
      SFX.page();
      renderDialogueLog();
      $('logModal').classList.remove('hidden');
    });

    $('btnCloseLog').addEventListener('click', function () {
      $('logModal').classList.add('hidden');
    });

    document.querySelector('#logModal .modal-backdrop').addEventListener('click', function () {
      $('logModal').classList.add('hidden');
    });

    $('btnClosePhoto').addEventListener('click', function () {
      $('photoModal').classList.add('hidden');
    });

    if ($('btnZoomScene')) {
      $('btnZoomScene').addEventListener('click', function (e) {
        e.stopPropagation();
        const imgEl = $('sceneBgImg');
        if (!imgEl || imgEl.classList.contains('hidden') || !imgEl.getAttribute('src')) return;
        SFX.click();
        const title = $('panelStageTag') ? $('panelStageTag').textContent : '';
        openPhotoModal(title, imgEl.getAttribute('src'));
        const lbl = $('photoModalLabel');
        if (lbl) lbl.textContent = title || (state.lang === 'en' ? 'Scene Image' : '장면 확대');
      });
    }

    document.querySelector('#photoModal .modal-backdrop').addEventListener('click', function () {
      $('photoModal').classList.add('hidden');
    });

    $('btnSaveCard').addEventListener('click', function () {
      SFX.click();
      downloadRankCardPng();
    });

    $('btnShareText').addEventListener('click', function () {
      SFX.click();
      copyResultText();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
