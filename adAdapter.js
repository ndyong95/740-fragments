/**
 * adAdapter.js
 * 자체 웹 / itch.io 배포와 GamePix SDK 배포를 원소스 멀티빌드로 대응하기 위한 광고 어댑터
 *
 * - mode: 'web' (기본값 - 자체 웹 / itch.io: 즉시 힌트 열림 및 대기 없는 전환)
 * - mode: 'gamepix' (GamePix 출시 시 'gamepix'로 전환하여 SDK 연동)
 */
(function (global) {
  const AdAdapter = {
    mode: 'web', // 'web' | 'gamepix'

    /**
     * SDK 초기화 (GamePix 환경 감지 시 자동 전환 옵션 제공)
     */
    init: function (options) {
      if (options && options.mode) {
        this.mode = options.mode;
      } else if (typeof global.GamePix !== 'undefined') {
        this.mode = 'gamepix';
      }
      console.log('[AdAdapter] Initialized in mode:', this.mode);
    },

    /**
     * 퍼즐 힌트용 보상형 광고 호출
     * @param {string} stageId - 예: 'stage1'
     * @param {string} puzzleId - 예: 'lock'
     * @param {function} onReward - 보상(힌트 표시) 콜백
     * @param {function} [onCancel] - 취소/실패 콜백
     */
    showRewardedHint: function (stageId, puzzleId, onReward, onCancel) {
      if (this.mode === 'gamepix' && typeof global.GamePix !== 'undefined' && typeof global.GamePix.rewardAd === 'function') {
        if (global.SoundManager) global.SoundManager.pauseAll();
        global.GamePix.rewardAd()
          .then(function (res) {
            if (global.SoundManager) global.SoundManager.resumeAll();
            if (res && res.success) {
              if (typeof onReward === 'function') onReward();
            } else if (typeof onCancel === 'function') {
              onCancel();
            }
          })
          .catch(function (err) {
            if (global.SoundManager) global.SoundManager.resumeAll();
            console.warn('[AdAdapter] Rewarded ad failed, falling back to reward:', err);
            if (typeof onReward === 'function') onReward();
          });
        return;
      }

      // 기본 웹 / itch.io 모드: 즉시 힌트 제공
      if (typeof onReward === 'function') {
        onReward();
      }
    },

    /**
     * 스테이지 전환 시 전면 광고 호출 (Stage 1->2, Stage 2->3)
     * @param {number} fromStage
     * @param {number} toStage
     * @param {function} onComplete - 전환 완료 콜백
     */
    showInterstitial: function (fromStage, toStage, onComplete) {
      if (this.mode === 'gamepix' && typeof global.GamePix !== 'undefined' && typeof global.GamePix.interstitialAd === 'function') {
        if (global.SoundManager) global.SoundManager.pauseAll();
        global.GamePix.interstitialAd()
          .then(function () {
            if (global.SoundManager) global.SoundManager.resumeAll();
            if (typeof onComplete === 'function') onComplete();
          })
          .catch(function (err) {
            if (global.SoundManager) global.SoundManager.resumeAll();
            console.warn('[AdAdapter] Interstitial ad failed:', err);
            if (typeof onComplete === 'function') onComplete();
          });
        return;
      }

      // 기본 웹 / itch.io 모드: 대기 없이 즉시 다음 스테이지 진입
      if (typeof onComplete === 'function') {
        onComplete();
      }
    },

    /**
     * 게임 진행 이벤트 로깅 (GamePix HappyMoment 등 확장용)
     */
    notifyHappyMoment: function () {
      if (this.mode === 'gamepix' && typeof global.GamePix !== 'undefined' && typeof global.GamePix.happyMoment === 'function') {
        global.GamePix.happyMoment();
      }
    }
  };

  global.AdAdapter = AdAdapter;
})(window);
