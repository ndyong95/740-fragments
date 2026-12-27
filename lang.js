/**
 * lang.js
 * 「7시 40분의 조각들」 다국어(i18n) 데이터 모듈
 * - 모든 UI, 대사, 단서(단톡방·영수증·포스터·전광판·편지), 힌트를 코드와 완전 분리
 * - 1차 완성본: 한국어(ko) 완비 / 영문(en) 기본 번역 포함 (추후 현지화 다듬기 가능)
 */
(function (global) {
  const LANG_DATA = {
    ko: {
      meta: {
        gameTitle: '7시 40분의 조각들',
        seriesTag: '미술부 사건파일 · EP.01',
        subtitle: '사라진 그림과 멈춘 시간, 진실을 향한 30분의 추적',
        startBtn: '사건 추적 시작하기',
        continueBtn: '이어서 추적하기',
        restartBtn: '처음부터 다시하기',
        langLabel: 'EN'
      },
      ui: {
        dialogueLog: '대화 기록',
        dialogueLogTitle: '대화 기록 (Log)',
        logEmpty: '아직 기록된 대사가 없습니다.',
        clueNotebook: '단서 수첩',
        clueEmpty: '아직 수집한 단서가 없습니다.',
        close: '닫기',
        hintBtn: '잠깐, 힌트 떠올리기',
        hintBtnAd: '힌트 떠올리기',
        hintOpened: '생각해낸 힌트',
        wrongTry: '음… 그건 좀 아닌 것 같은데. 단서를 다시 살펴볼까?',
        soundOn: '효과음 켜짐',
        soundOff: '효과음 꺼짐',
        replayVideo: '영상 다시 보기',
        inspectPrompt: '🔍 그림 속에서 결정적 단서를 직접 눌러보세요',
        inspectEnterBtn: '🔍 그림에서 단서 찾기',
        inspectWrong: '음… 거긴 특별한 게 없는 것 같은데.',
        next: '다음으로',
        confirm: '확인',
        stagePrefix: 'STAGE',
        timeRemaining: '약속까지',
        stageNames: {
          1: 'Stage 1 · 미술실',
          2: 'Stage 2 · 무인 카페 모노',
          3: 'Stage 3 · 기차역 승강장'
        },
        sceneLocations: {
          s1_hook: 'Stage 1 · 미술실',
          s1_chat: 'Stage 1 · 미술실',
          s1_confront: 'Stage 1 · 복도',
          s1_ally: 'Stage 1 · 복도',
          s1_lock: 'Stage 1 · 미술실',
          s1_clear: 'Stage 1 · 미술실',
          s2_arrive: 'Stage 2 · 무인 카페 \'모노\'',
          s2_observe_keys: 'Stage 2 · 무인 카페 \'모노\'',
          s2_blackout: 'Stage 2 · 무인 카페 \'모노\'',
          s2_bag_empty: 'Stage 2 · 무인 카페 \'모노\'',
          s2_dohyun: 'Stage 2 · 무인 카페 \'모노\'',
          s2_receipt: 'Stage 2 · 무인 카페 \'모노\'',
          s2_kiosk: 'Stage 2 · 무인 카페 \'모노\'',
          s2_cctv: 'Stage 2 · 무인 카페 \'모노\'',
          s2_confront: 'Stage 2 · 무인 카페 \'모노\'',
          s2_escape: 'Stage 2 · 무인 카페 \'모노\'',
          s3_intro: 'Stage 3 · 기차역 승강장',
          s3_loop: 'Stage 3 · 대합실 & 게시판',
          s3_loop_end: 'Stage 3 · 승강장 끝',
          s3_loop_bench: 'Stage 3 · 대합실 벤치',
          s3_loop_gate: 'Stage 3 · 대합실 게시판',
          s3_calc: 'Stage 3 · 개찰구 노선도',
          s3_locker: 'Stage 3 · 07번 보관함',
          s3_ending: 'Stage 3 · 07번 보관함',
          s3_finale: 'Stage 3 · 7시 41분의 승강장'
        },
        stageTransition: {
          to2Title: 'STAGE 2 · 무인 카페 \'모노\'',
          to2Desc: '폭우가 쏟아지는 저녁 7시. 오래된 영수증이 가리키는 곳으로 향한다.',
          to2Btn: '무인 카페 \'모노\'로 이동',
          to3Title: 'STAGE 3 · 기차역 7시 40분 승강장',
          to3Desc: '안개와 비 사이로 멈춰 선 전광판. 하은 선배의 마지막 조각을 찾아서.',
          to3Btn: '기차역으로 이동'
        }
      },
      characters: {
        narrator: '내레이션',
        me: '나 (미술부 후배)',
        taewoo: '김태우 (미술부 부장)',
        haeun: '서하은 (문자 / 편지)',
        woojin: '정우진 (미술 강사)',
        jimin: '한지민 (하은의 동급생)',
        dohyun: '송도현 (기차역 역무원)',
        soyul: '이소율 (사진부)',
        minjae: '박민재 (미술부 신입)'
      },
      clues: {
        fake_sms: {
          title: '하은 선배 사칭 문자',
          desc: '"오늘 밤 7시까지 그림 〈7시 40분의 승강장〉을 미술학원 근처 무인 카페 \'모노\'로 가져다줘." — 발신 번호가 낯설다.'
        },
        group_chat: {
          title: '미술부 단톡방 증언',
          desc: '이소율(17:50 사진: 맑은 창밖, 그림 존재) / 박민재(18:10 청소 후 퇴실, 그때까지 그림 존재).'
        },
        blue_shoe: {
          title: '태우의 운동화 밑창',
          desc: '18:00 이후 내린 빗물과 미술실 바닥에 떨어진 파란 아크릴 물감이 함께 묻어 있다.'
        },
        original_usb: {
          title: '원본 USB & 모노 영수증',
          desc: '액자 뒤 얇은 종이 쪽지(도형 암호 740)로 연 미술실 하은 선배 개인 캐비닛에서 발견한 원본 USB와 오래된 카페 영수증.'
        },
        mono_receipt: {
          title: '바닥에 떨어진 모노 영수증',
          desc: '송도현이 어둠 속에서 부딪힌 사람에게서 떨어진 영수증을 주웠다. 하단에 [포인트 적립: 010-****-7402](정우진 번호 뒷자리, 한지민 확인)가 찍혀 있고, 정전 1분 전인 19:19:12 결제와 우천 타임세일(19:00~19:15) 20% 할인 미적용(10,000원)이 선명하다.'
        },
        dohyun_keys: {
          title: '송도현의 열쇠 꾸러미 소리',
          desc: '정전 내내 출입문 쪽(차단기 확인)에서 찰랑거리는 금속 열쇠 소리가 들렸다. 송도현의 알리바이가 입증되었으며, 허리춤 열쇠 소리는 기차역에서도 이어지는 단서다.'
        },
        kiosk_slip: {
          title: '정우진의 키오스크 말실수',
          desc: '정전(19:20~19:25) 중에 지민이 "키오스크 화면 불빛" 앞에 있었다고 진술했다. 정전 중엔 불빛이 켜질 수 없다.'
        },
        cctv_watch: {
          title: '비상 CCTV 7시 23분 손목시계',
          desc: '3초 흑백 영상 속, 가방에 손을 뻗는 소매 사이로 7시 23분에 멈춘 정우진의 손목시계가 포착됐다.'
        },
        station_loop: {
          title: '대합실 단서 (우산 & 게시판 포스터)',
          desc: '벤치 위 파란 리본 우산 4개([4])와 유리 게시판 축제 포스터의 강조 숫자([7], [0])·보관함 번호([07번])가 740을 가리킨다.'
        },
        speed_calc: {
          title: '1.2km 거속시 증명 (19:43)',
          desc: '카페에서 기차역까지 1.2km(도보 18분). 정전 종료(19:25) 후 출발해도 19:43 이후 도착하므로 19:40 전 도착은 불가능하다.'
        },
        copy_usb: {
          title: '사본 USB & 하은의 편지',
          desc: '원본 작업 타임랩스, 메타데이터, 그리고 정우진과 하은 아버지 회사 대표(지역유지)의 뒷거래 영상이 담겨 있다.'
        }
      },
      // Stage 1: 미술실 (첫 10초 훅 포함)
      stage1: {
        hook: {
          sceneGuide: '[웹툰 컷 1-1] 노을빛과 빗방울이 스치는 방과 후 미술실. 이젤 위에는 하은 선배의 그림 〈7시 40분의 승강장〉이 있던 자리가 텅 비어 있고, 바닥에 파란 아크릴 물감이 살짝 번져 있다.',
          timeBadge: '18:30 · 약속까지 30분',
          smsSender: '010-0000-4829',
          smsTime: '오늘 오후 6:15',
          smsBody: '미안해, 급하게 부탁할 게 있어. 오늘 밤 7시까지 내 그림 〈7시 40분의 승강장〉을 미술학원 근처 무인 카페 \'모노\'로 가져다줄 수 있을까? 아무한테도 말하지 말고. — 하은이가',
          speaker: 'me',
          dialogue: '내일 축제에 걸릴 하은 선배의 그림이 사라졌다! 방금 온 이 문자… 진짜 선배가 보낸 걸까?',
          actionBtn: '미술부 단톡방부터 확인하기'
        },
        chat: {
          sceneGuide: '[웹툰 컷 1-2] 스마트폰 화면을 들여다보는 주인공. 미술부 단톡방에 방금 올라온 사진과 메시지가 보인다.',
          chatTitle: '🎨 청운고 미술부 단톡방 (6)',
          messages: [
            {
              sender: '이소율 (사진부)',
              time: '오후 5:50',
              text: '내일 축제 팸플릿용으로 〈7시 40분의 승강장〉 찍어뒀어! 창밖 노을까지 맑아서 진짜 예쁘게 나옴 ☀️',
              photoTag: '📷 [기록 사진: 17:50] 이젤 위 선명한 파란 승강장 그림 + 맑은 노을 창밖'
            },
            {
              sender: '박민재 (1학년)',
              time: '오후 6:10',
              text: '저 방금 미술실 청소 끝내고 문 잠갔어요! 내일 축제 전시할 하은 선배 그림도 이젤에 반듯하게 맞춰두고 나왔습니다 ㅎㅎ 아 근데 나오자마자 비가 쏟아지네요 ☔'
            }
          ],
          speaker: 'me',
          dialogue: '5시 50분엔 맑았고, 6시 10분 박민재가 나갈 때까지도 그림은 있었어. 비가 오기 시작한 6시 10분 이후에 누군가 들어온 거야!',
          actionBtn: '복도로 나가 흔적 찾기'
        },
        confront: {
          sceneGuide: '[웹툰 컷 1-3] 비 내리는 학교 복도. 접은 우산과 어깨 가방을 멘 김태우 부장이 당황한 표정으로 서 있다.',
          speaker: 'taewoo',
          dialogue: '어, 이 시간에 아직 학교에 있었어? 오늘 선생님 심부름 때문에 전시회 준비 같이 못 도와줘서 미안해. 난 교실에 두고 온 우산 챙겨서 이제 막 집에 가는 길이야.',
          question: '(어딘가 이상한데… 그림을 자세히 살펴보자.)',
          foundText: '"선배, 운동화 밑창 봐요. 빗물이랑… 미술실 바닥의 파란 아크릴 물감이 같이 묻어 있어요!"',
          hint: '(하늘과 복도 말고… 아래쪽을 자세히 보자. 비는 6시 10분 이후에 왔지.)',
          wrongFeedback: '음… 거긴 특별한 게 없는 것 같은데. 좀 더 아래쪽을 살펴볼까?'
        },
        ally: {
          sceneGuide: '[웹툰 컷 1-4] 두 사람의 스마트폰을 나란히 맞댄 컷. 놀랍게도 주인공과 김태우에게 완전히 똑같은 모르는 번호의 문자가 와 있다.',
          speaker: 'taewoo',
          dialogue: '…미안해. 하은이한테서 문자가 와서, 비밀로 하고 그림을 챙겨가는 길이었어.',
          speaker2: 'me',
          dialogue2: '…어? 저도 똑같은 문자 받았어요. 이 번호 맞죠?',
          speaker3: 'taewoo',
          dialogue3: '뭐?! 나만 받은 게 아니었어…? 잠깐, 그림 꺼내보다가 봤는데… 액자 뒷면에 얇은 쪽지가 붙어 있어.',
          actionBtn: '쪽지를 보고 미술실 캐비닛 확인하기'
        },
        lock: {
          sceneGuide: '[웹툰 컷 1-5] 미술실 구석에 남아 있던 하은 선배의 개인 캐비닛. 3자리 숫자 자물쇠가 채워져 있고, 액자 뒤에서 떼어낸 얇은 쪽지에 도형 암호가 적혀 있다.',
          speaker: 'me',
          dialogue: '액자 뒤 쪽지가 하은 선배의 미술실 캐비닛을 가리키고 있어! 3자리 자물쇠가 채워져 있네. 쪽지의 도형 규칙으로 열어보자.',
          tagTitle: '액자 뒤 쪽지 · 하은의 캐비닛 암호',
          ruleText: '규칙: ■ + 1  /  ▲ × 2  /  ● = 0',
          shapesLabel: '도형을 왼쪽부터 차례대로 계산해 세 자리를 맞춰보자',
          inputPlaceholder: '3자리 숫자',
          submitBtn: '열어보기',
          hint: '태우: "왼쪽부터 하나씩 해보자. ■가 6개니까 6+1은 7, ▲가 2개니까 2×2는 4… ●는 무조건 0이래!"',
          wrongFeedback: '딸깍— 안 열리네. 태우: "어라, 도형 순서(■ → ▲ → ●)대로 다시 계산해 볼까?"'
        },
        clear: {
          sceneGuide: '[웹툰 컷 1-6] 캐비닛 자물쇠가 "7-4-0"에 맞춰지며 열리는 순간. 안에서 파란 스티커가 붙은 원본 USB와 빛바랜 무인 카페 \'모노\' 영수증이 나온다.',
          speaker: 'taewoo',
          dialogue: '740… \'7시 40분\'이었네! 안에 USB랑… 어? 아까 문자에 적힌 카페 \'모노\' 영수증이야. 날짜가 하은 선배 떠나던 1년 전이네… 일단 7시 전에 직접 가보자! 진짜 하은 선배인가…',
          actionBtn: '무인 카페 \'모노\'로 출발'
        }
      },
      // Stage 2: 무인 카페 모노
      stage2: {
        arrive: {
          sceneGuide: '[웹툰 컷 2-1] 폭우가 유리창을 때리는 저녁 7시의 무인 카페 \'모노\'. 따뜻한 조명 아래 하은의 동급생 한지민, 현역 미술 강사 정우진, 그리고 허리춤에 묵직한 역무원 열쇠 꾸러미를 찬 송도현이 앉아 있다.',
          speaker0: 'jimin',
          dialogue0: '어? 태우야, 너도 여기 왔어? 아, 이쪽은 예전에 하은이랑 같이 다니던 미술학원 정우진 선생님이셔.',
          speaker: 'woojin',
          dialogue: '반갑구나. 지민이한테 들었어, 내일 축제에 하은이 그림이 다시 걸린다지? 비도 오는데 그림까지 들고 무슨 일이야?',
          speaker2: 'me',
          dialogue2: '(정우진 테이블 위 아이스 아메리카노와 카페라떼를 스치듯 보며, 태우에게 낮게 속삭인다) "선배, 저 선생님 1년 전 하은 선배 학원 표절 얘기 돌았던 분 맞죠? 하은 선배는 왜 여기로 오라고 했을까… 캐비닛에 숨겨둔 하은 선배 USB엔 뭐가 들었을까요? 일단 내 가방 앞주머니에 잘 넣어뒀어요." — 옆 테이블 정우진의 눈빛이 차갑게 굳는다.',
          actionBtn: '잠시 후, 19시 20분…'
        },
        blackout: {
          sceneGuide: '[웹툰 컷 2-2] 번쩍이는 번개와 함께 툭— 카페 전체의 전기가 나간다! 다른 손님들도 웅성거리며 손전등을 켠다. 주인공과 태우가 지민이를 챙기려 일어났지만 어둠과 인파에 엇갈려 잠깐 놓친 5분.',
          speaker: 'me',
          dialogue: '불이 꺼졌어! 지민이를 챙기려 일어났는데… 어둠과 손님들 사이에 엇갈려 잠깐 놓쳤다. 그때 어둠 속에서 무언가 움직이더니, 퍽! 부딪히는 소리가 났다.',
          actionBtn: '불이 돌아온 테이블 확인하기'
        },
        bagEmpty: {
          sceneGuide: '[웹툰 컷 2-2B] 19시 25분, 조명이 다시 켜진 직후. 테이블 위 내 가방 앞주머니가 활짝 열려 텅 비어 있고, 바로 옆에서 송도현 역무원이 바닥의 영수증을 줍고 있다.',
          speaker: 'taewoo',
          dialogue: '불이 들어왔다! 어… 네 가방 앞주머니가 열려 있어. 하은 선배 USB가 사라졌어! 아저씨, 왜 저희 가방 옆에 계세요?',
          speaker2: 'dohyun',
          dialogue2: '오해 말렴. 난 정전되자마자 출입문 쪽 차단기를 확인하러 갔다가, 불 켜지기 직전에 돌아오면서 누군가와 부딪혔어. 그 사람이 이 영수증을 흘렸더구나.',
          actionBtn: '송도현 아저씨의 말 확인하기'
        },
        dohyunCheck: {
          sceneGuide: '[웹툰 컷 2-2C] 가방 옆에 서서 구겨진 영수증을 든 송도현 역무원. 차분하고 따뜻한 눈빛이다.',
          speaker: 'dohyun',
          dialogue: '난 정전 동안 출입문 쪽 차단기를 확인하러 갔다가, 돌아오는 길에 누군가와 부딪혔단다.',
          question: '(아까 정전 때 들렸던 찰랑거리는 소리… 그림 속에서 확인해 보자.)',
          foundText: '"아! 허리춤의 저 열쇠 꾸러미… 가방 지퍼가 열리던 바로 그 순간, 저 멀리 출입문 쪽에서 들렸던 소리예요!"',
          hint: '(아저씨 제복의 허리춤 쪽을 유심히 살펴보자.)',
          wrongFeedback: '음… 그쪽엔 별다른 게 없어 보여. 아저씨 제복 쪽을 좀 더 자세히 볼까?'
        },
        receipt: {
          sceneGuide: '[웹툰 컷 2-3] 송도현이 건넨 구겨진 무인 카페 \'모노\' 영수증. 하단에 [포인트 적립: 010-****-7402]가 찍혀 있고, 한지민이 친구들에게 조심스레 알린다.',
          speaker: 'jimin',
          dialogue: '태우야, 영수증 밑에 7402… 정우진 선생님 번호 뒷자리랑 똑같은데?',
          speaker2: 'me',
          dialogue2: '"선생님, 여기 7402… 선생님 번호 맞으세요?"',
          speaker3: 'woojin',
          dialogue3: '칫… 맞긴 한데, 19시 10분에 커피 뽑고 지나가다 흘렸나 보군! 정전 땐 안 움직였어!',
          receiptHeader: '무인 카페 모노 (CAFE MONO)',
          receiptDate: '결제시각: 2026-10-23  19:19:12',
          receiptItems: [
            { name: '아메리카노 (ICE)', price: '4,500원' },
            { name: '카페라떼 (HOT)', price: '5,500원' }
          ],
          receiptNotice: '* 우천 타임세일 (19:00~19:15) 결제 시 20% 자동 할인',
          receiptTotal: '결제금액: 10,000원',
          receiptMember: '포인트 적립: 010-****-7402',
          prompt: '정우진의 말과 어긋나는 부분을 영수증에서 직접 눌러 짚어보자!',
          choices: [
            { id: 'wrong1', text: '"아메리카노랑 라떼를 두 잔이나 시키셨네요?"' },
            { id: 'correct', text: '"19시 10분이 아니라 정전 1분 전인 19시 19분 결제예요! 타임세일(19:00~19:15) 20% 할인도 안 됐고요."' },
            { id: 'wrong2', text: '"영수증에 매장 이름이 영어로 찍혀 있네요…?"' }
          ],
          hint: '태우: "선생님은 19시 10분이라고 했잖아. 결제 시각(19:19:12)이랑 타임세일(19:00~19:15) 할인 여부부터 봐!"',
          wrongFeedback: '정우진: "글쎄, 그걸로 날 의심하긴 좀 이르지 않나? 다시 봐." (음, 핵심을 놓쳤나 봐.)'
        },
        kiosk: {
          sceneGuide: '[웹툰 컷 2-4] 자기 번호까지 들통난 정우진이 한지민 쪽을 가리키며 변명한다.',
          speaker: 'woojin',
          thought: '(칫… 지민이 너까지 날 몰아세우나?)',
          dialogue: '내가 아니라 저기 지민이가 수상해! 정전 중에 똑똑히 봤다고.',
          testimonyTitle: '정우진의 증언 — 모순되는 문장을 직접 눌러 지적하세요',
          statements: [
            { id: 'w1', text: '"정전되자마자 다들 핸드폰 손전등을 켰잖아."' },
            { id: 'w2', text: '"나도 정신이 없어서 그땐 정신없이 주위만 살폈어."' },
            { id: 'correct', text: '"그런데 키오스크 화면에 뜬 주문 번호 앞에서 지민이가 서성거리다가 네 가방 쪽으로 가더군."' },
            { id: 'w3', text: '"다들 어두워서 못 봤겠지만, 난 똑똑히 봤다고."' }
          ],
          foundText: '"손전등은 켜질 수 있어도… 정전 중엔 키오스크 화면도 완전히 꺼져 있었어요! 주문 번호를 어떻게 보셨다는 거죠?"',
          hint: '(정전 중에는 핸드폰 손전등 같은 배터리 기기만 켜질 수 있어. 전기가 끊기면 꺼지는 게 어떤 문장에 숨어 있지?)',
          wrongFeedback: '음… 그 문장은 실제로 그럴 수 있는 말 같아. 다른 문장을 다시 짚어볼까?'
        },
        cctv: {
          sceneGuide: '[웹툰 컷 2-5] 카페 구석 비상 배터리로 작동하던 소형 CCTV 모니터. 3초 분량의 흑백 클립이 재생된다.',
          speaker: 'taewoo',
          dialogue: '사장님 비상용 CCTV에 정전 중 3초가 찍혔어! 초(프레임)를 넘겨보며 결정적인 단서를 직접 눌러 찾아봐!',
          prompt: '프레임을 확인하고, 화면 속 결정적 단서를 직접 눌러보세요.',
          foundText: '"정전 시각(19:23)에 가방에 손을 댄 건… 소매 사이 이 클래식 손목시계, 정우진 선생님 거잖아요!"',
          frames: [
            { time: '00:01', label: '19:22:58', desc: '19:22:58' },
            { time: '00:02', label: '19:23:01', desc: '19:23:01' },
            { time: '00:03', label: '19:23:03', desc: '19:23:03' }
          ],
          hint: '(00:02 프레임에서 가방으로 뻗은 소매와 손목 쪽을 유심히 살펴보자.)',
          wrongFeedback: '여기엔 결정적인 흔적이 안 보여… 다른 초(프레임)나 다른 곳을 눌러볼까?'
        },
        confront: {
          sceneGuide: '[웹툰 컷 2-5B] 결정적인 손목시계 증거 앞에 표정이 싸늘하게 바뀌는 정우진. 두 학생이 정우진을 정면으로 몰아세운다.',
          speaker1: 'me',
          dialogue1: '손목시계까지 찍혔어요. 하은 선배인 척 가짜 문자 보낸 것도 선생님이시죠? 내일 축제에 걸릴 그림을 없애려고 저희를 부른 거잖아요!',
          speaker2: 'woojin',
          dialogue2: '눈치가 빠르네. 그래, 원래는 그림만 처리하려 했지. 그런데 너희가 미술실 캐비닛에서 USB가 나왔다고 떠드는 걸 들어버렸거든.',
          speaker3: 'taewoo',
          dialogue3: 'USB를 가져가 봤자 소용없어요! 원본 그림은 아직 저희한테 있다고요. 전문가한테 안료랑 제작 시기 감정을 맡기면 표절은 다 들통날 거예요!',
          actionBtn: '정우진의 다음 말을 지켜본다'
        },
        escape: {
          sceneGuide: '[웹툰 컷 2-6] 차갑게 비웃으며 카페 문을 열고 폭우 속으로 사라지는 정우진. 문이 닫힌 뒤, 조용히 지켜보던 송도현 역무원이 따뜻한 눈빛으로 다가온다.',
          speaker: 'woojin',
          dialogue: '"전문가 감정? 그래, 학생답게 순진한 생각이네. 증명하려면 몇 달은 걸릴 텐데… 결국 끝까지 살아남는 쪽이 원본이 되는 거야."',
          speakerMid: 'taewoo',
          dialogueMid: '(말릴 틈도 없이 정우진이 폭우 속으로 사라진다) "젠장… 놓쳤어! USB에 뭐가 있었는지 확인도 못 했는데…"',
          speaker2: 'dohyun',
          dialogue2: '괜찮단다. 그 강사는 모르는 게 하나 있거든. 1년 전 하은이가 떠나던 밤, 내게 사본 USB를 하나 더 맡겨두었어. 기차역 7시 40분 막차 승강장 보관함에 있단다.',
          actionBtn: '기차역 승강장으로 달려가기'
        }
      },
      // Stage 3: 기차역 (공간 순환 루프 + 거속시 + 보관함 + 엔딩)
      stage3: {
        intro: {
          sceneGuide: '[웹툰 컷 3-1] 안개와 빗방울이 흩날리는 작은 기차역 승강장. 오작동한 전광판이 "7:40"에 멈춘 채 깜빡이고, 안내 방송 뒤로 맑은 열쇠 꾸러미 소리가 들린다.',
          speaker: 'me',
          dialogue: '기차역에 도착했어! …어? 저 전광판, 고장 난 것처럼 07:40에 멈춘 채 깜박이기만 하네. 아저씨 말씀으론 1년 전 하은 선배가 직접 보관함을 잠그면서, 자신을 진심으로 찾는 친구들이 풀 수 있게 대합실에 힌트를 남겨뒀대. 방금 안내 방송 뒤로 찰랑— 하는 열쇠 소리도 들렸어!',
          actionBtn: '대합실에서 하은 선배의 힌트 찾기'
        },
        loopUI: {
          boardLabel: '막차 출발 예정 · 전광판 정지',
          statusHint: '안개 속 3구역을 순환하며 단서 3개를 모두 찾으세요.',
          locations: {
            end: '승강장 끝',
            bench: '대합실 벤치',
            gate: '벽면 게시판'
          },
          zoneHint: {
            end: '안내 방송 뒤로 열쇠 소리가 들렸어… 승강장 기둥 쪽을 직접 눌러 살펴보자.',
            bench: '대합실 벤치를 직접 눌러 놓친 단서가 있는지 확인하자.',
            gate: '대합실 벽면 게시판을 직접 눌러 살펴보자.'
          },
          progressLabel: '발견한 단서',
          endFound: '승강장 기둥의 메모! "진실을 찾는 아이들에게. 보관함 암호는 내가 가장 사랑한 시간." (열쇠 소리도 이 근처에서 났어.)',
          umbrellaFound: '벤치 위 파란 리본 우산 4개! 리본 안쪽에 작게 [4]가 적혀 있어.',
          posterFound: '유리 게시판 축제 포스터! 보관함은 [07번], 진하게 덧칠된 숫자는 [7]과 [0]이야.',
          wrongTap: '음… 여긴 별다른 흔적이 없네. 주변을 좀 더 자세히 살펴보자.',
          nextZoneBtn: '다음 구역으로 이동 →',
          loopBackBtn: '안개 너머로 계속 걷기 →',
          loopMsg: '안개가 너무 짙어서 또 같은 승강장 끝으로 돌아왔어… 놓친 단서가 있을 거야.',
          posterTitle: '청운고 가을 미술제 · 보관함 07번',
          posterBody: '강조된 글자: [ 7 ] 시 4 [ 0 ] 분의 승강장',
          proceedCalcBtn: '단서 3개 완료! → 07번 보관함 확인 (동선 검증)'
        },
        loopEvents: {
          end: [
            {
              sceneGuide: '[웹툰 컷 3-2A] 안개 자욱한 승강장 끝. 비 오는 선로 너머로 낡은 스피커에서 지지직거리는 안내 방송이 흐른다.',
              speaker: 'narrator',
              dialogue: '안내 방송: "잠시 후 7시 40분 막차가…" — 방송 뒤로 찰랑, 찰랑 맑은 열쇠 꾸러미 소리가 들린다. 송도현 역무원이 방금 지나간 흔적이다!'
            },
            {
              sceneGuide: '[웹툰 컷 3-2B] 승강장 끝 기둥에 작은 메모가 붙어 있다. "진실을 찾는 아이들에게. 보관함 비밀번호는 하은이가 가장 사랑한 시간."',
              speaker: 'taewoo',
              dialogue: '열쇠 꾸러미 소리가 벤치 쪽에서 벽면 게시판 쪽으로 이어졌어! 보관함 번호와 비밀번호 단서가 분명 거기에 있을 거야.'
            }
          ],
          bench: [
            {
              sceneGuide: '[웹툰 컷 3-3A] 빗물 맺힌 나무 벤치. 지금은 투명 우산이 2개 놓여 있다.',
              speaker: 'me',
              dialogue: '벤치에 투명 우산이 2개 놓여 있네. 다른 곳을 둘러보고 다시 와 볼까?'
            },
            {
              sceneGuide: '[웹툰 컷 3-3B] 다시 돌아온 벤치! 어느새 우산이 4개로 늘어나 있고, 네 번째 우산 손잡이에 숫자 "4"가 적힌 파란 리본이 묶여 있다.',
              speaker: 'taewoo',
              dialogue: '어?! 아까는 2개였는데 우산이 4개로 바뀌었어! 네 번째 우산에 파란 리본으로 숫자 [4]가 적혀 있어!'
            }
          ],
          gate: [
            {
              sceneGuide: '[웹툰 컷 3-4A] 대합실 벽면 게시판. 빛바랜 학교 축제 포스터가 붙어 있다.',
              posterTitle: '청운고 가을 미술제 안내',
              posterBody: '전시 작품: 서하은 〈7시 40분의 승강장〉 / 개장: 저녁 7시',
              speaker: 'me',
              dialogue: '대합실 게시판에 우리 학교 축제 포스터가 붙어 있어. 한 번 더 유심히 살펴볼까?'
            },
            {
              sceneGuide: '[웹툰 컷 3-4B] 안개가 걷히며 게시판 포스터의 글자가 다르게 보인다! 유독 진하게 덧칠된 숫자 [7]과 [0]이 눈에 띈다.',
              posterTitle: '청운고 가을 미술제 · 보관함 07번',
              posterBody: '강조된 글자: [ 7 ] 시 4 [ 0 ] 분의 승강장',
              speaker: 'me',
              dialogue: '포스터 글자가 바뀌어 보여! 보관함은 [07번], 그리고 우산의 [4]와 포스터의 [7], [0]을 합치면…!'
            }
          ]
        },
        calc: {
          sceneGuide: '[웹툰 컷 3-5] 개찰구 앞 노선도와 거리 표지판. "무인 카페 모노 → 기차역: 1.2km (도보 약 18분)"이라고 적혀 있다.',
          speaker: 'taewoo',
          dialogue: '잠깐, 혹시 정우진 선생님이 우리보다 먼저 기차역에 와서 보관함을 건드렸으면 어떡하지? 정전이 끝난 19시 25분에 출발했다면 몇 시에 도착할까?',
          infoBox: '거리: 1.2km  |  보통 걸음: 시속 4km (18분 소요)  |  정전 종료: 19시 25분',
          question: '정전이 끝난 19시 25분에 바로 걸어 나왔다면… 몇 시쯤 도착할까?',
          choices: [
            { id: 'wrong1', text: '"19시 37분이면… 벌써 도착하고도 남았겠네."' },
            { id: 'correct', text: '"19시 43분! 그럼 7시 40분 전엔 절대 못 와. 보관함은 아직 안전해!"' },
            { id: 'wrong2', text: '"19시 39분쯤… 딱 아슬아슬하게 도착했을 것 같아."' }
          ],
          hint: '태우: "25분에 18분을 더하면… 43분이지? 그럼 40분보다 늦잖아!"',
          wrongFeedback: '태우: "어라, 계산이 조금 헷갈렸다. 19시 25분에 18분을 다시 더해보자!"'
        },
        locker: {
          sceneGuide: '[웹툰 컷 3-6] 승강장 한쪽 07번 물품 보관함. 3자리 다이얼 자물쇠가 걸려 있다.',
          speaker: 'me',
          dialogue: '정우진은 19시 43분 전엔 절대 올 수 없어! 이제 07번 보관함을 열자. 우산과 포스터, 그리고 하은 선배의 시간을 떠올려 봐.',
          inputPlaceholder: '비밀번호 3자리',
          submitBtn: '07번 열어보기',
          hint: '태우: "포스터의 [7], 우산의 [4], 포스터의 [0]… 아까 미술실 캐비닛이랑 똑같은 740이야!"',
          wrongFeedback: '철컥— 꼼짝도 안 해. 태우: "포스터랑 우산 숫자, 그리고 하은 선배의 7시 40분을 떠올려 보자."'
        },
        ending: {
          sceneGuide: '[웹툰 컷 3-7] 보관함 안에서 나온 사본 USB와 정갈한 손글씨 편지. 노트북 화면에 재생된 타임랩스와 뒷거래 영상 속 중년 남성의 얼굴을 본 순간, 두 사람이 숨을 멈춘다.',
          letterTitle: '하은 선배의 편지',
          letterBody: '내 그림을 진심으로 찾아준 후배들에게.\n아빠 회사 발령 때문에 갑자기 떠나게 됐지만, 내 7시 40분은 아직 그 미술실에 남아 있어.\nUSB 안에 내가 그림을 그린 타임랩스와 날짜 기록, 그리고 선생님이 낯선 아저씨와 거래하던 영상을 담아뒀어.\n부디 내 그림이 진짜 이름으로 걸릴 수 있게 도와줘. — 하은',
          revelationSpeaker: 'taewoo',
          revelationDialogue: '잠깐… 이 영상 속 정우진과 거래하는 중년 남자… 하은 선배 아버지 회사의 대표(지역유지)잖아! 선배 부모님의 갑작스러운 지방 발령도 단순한 회사 사정이 아니라 보복성 발령이었던 거야!',
          finaleBtn: '진실을 세상에 알리기 (엔딩 보기)'
        },
        finale: {
          sceneGuide: '[웹툰 컷 3-8] 드디어 비가 그친 승강장. 오작동하던 전광판이 "7:40"에서 "7:41"로 부드럽게 넘어가고, 어둠 너머로 막차의 따뜻한 금빛 헤드라이트가 두 사람을 비춘다.',
          speaker: 'me',
          dialogue: '멈춰 있던 7시 40분이 드디어 7시 41분으로 움직였다. 내일 축제엔 반드시 하은 선배의 이름으로 그림이 걸릴 거야.',
          cardBtn: '추리 등급 카드 확인하기'
        }
      },
      result: {
        title: '사건 해결 완료!',
        rankLabel: '탐정 등급',
        timeLabel: '클리어 시간',
        hintLabel: '힌트 사용',
        hintUnit: '회',
        saveCardBtn: '결과 카드 이미지 저장 (PNG)',
        shareBtn: '결과 텍스트 복사하기',
        copiedToast: '클리어 결과가 복사되었습니다!',
        episodeBadge: '「미술부 사건파일」 Episode 1 완료',
        nextEpisodeTitle: 'NEXT EPISODE 예고 · 「오후 4시 15분의 악보」',
        nextEpisodeDesc: '음악실 폐쇄 직전 사라진 콩쿠르 자작곡 악보. 다음 사건에서 다시 만나요!',
        surveyBtn: 'EP.02 출시 알림 & 짧은 설문 (30초)',
        replayBtn: '처음부터 다시 플레이'
      }
    },

    // 영문(en) 확장 구조 완비 (언어 전환 버튼으로 즉시 테스트 및 GamePix 글로벌 배포 기반)
    en: {
      meta: {
        gameTitle: 'Fragments of 7:40',
        seriesTag: 'Art Club Case Files · EP.01',
        subtitle: 'A missing painting, a frozen clock, and 30 minutes to uncover the truth.',
        startBtn: 'Start Investigation',
        continueBtn: 'Continue',
        restartBtn: 'Play Again',
        langLabel: 'KR'
      },
      ui: {
        dialogueLog: 'Log',
        dialogueLogTitle: 'Dialogue Log',
        logEmpty: 'No dialogue recorded yet.',
        clueNotebook: 'Clue Notebook',
        clueEmpty: 'No clues collected yet.',
        close: 'Close',
        hintBtn: 'Wait, need a hint?',
        hintBtnAd: 'Think of a hint',
        hintOpened: 'Hint remembered',
        wrongTry: 'Hmm… that doesn\'t feel right. Let\'s check the clues again.',
        soundOn: 'SFX On',
        soundOff: 'SFX Off',
        replayVideo: 'Replay Video',
        inspectPrompt: '🔍 Tap the crucial clue directly on the image',
        inspectEnterBtn: '🔍 Inspect the Scene',
        inspectWrong: 'Hmm… nothing unusual there.',
        next: 'Next',
        confirm: 'Confirm',
        stagePrefix: 'STAGE',
        timeRemaining: 'Time Left',
        stageNames: {
          1: 'Stage 1 · Art Room',
          2: 'Stage 2 · Self-Serve Cafe Mono',
          3: 'Stage 3 · Train Platform'
        },
        sceneLocations: {
          s1_hook: 'Stage 1 · Art Room',
          s1_chat: 'Stage 1 · Art Room',
          s1_confront: 'Stage 1 · Hallway',
          s1_ally: 'Stage 1 · Hallway',
          s1_lock: 'Stage 1 · Art Room',
          s1_clear: 'Stage 1 · Art Room',
          s2_arrive: 'Stage 2 · Cafe "Mono"',
          s2_observe_keys: 'Stage 2 · Cafe "Mono"',
          s2_blackout: 'Stage 2 · Cafe "Mono"',
          s2_bag_empty: 'Stage 2 · Cafe "Mono"',
          s2_dohyun: 'Stage 2 · Cafe "Mono"',
          s2_receipt: 'Stage 2 · Cafe "Mono"',
          s2_kiosk: 'Stage 2 · Cafe "Mono"',
          s2_cctv: 'Stage 2 · Cafe "Mono"',
          s2_confront: 'Stage 2 · Cafe "Mono"',
          s2_escape: 'Stage 2 · Cafe "Mono"',
          s3_intro: 'Stage 3 · Train Platform',
          s3_loop: 'Stage 3 · Waiting Hall',
          s3_loop_end: 'Stage 3 · Platform End',
          s3_loop_bench: 'Stage 3 · Waiting Bench',
          s3_loop_gate: 'Stage 3 · Notice Board',
          s3_calc: 'Stage 3 · Station Map',
          s3_locker: 'Stage 3 · Locker #07',
          s3_ending: 'Stage 3 · Locker #07',
          s3_finale: 'Stage 3 · Platform at 7:41'
        },
        stageTransition: {
          to2Title: 'STAGE 2 · Self-Serve Cafe "Mono"',
          to2Desc: '7:00 PM in pouring rain. Following the faded receipt to the meeting point.',
          to2Btn: 'Head to Cafe "Mono"',
          to3Title: 'STAGE 3 · Platform 7:40',
          to3Desc: 'A frozen departure board in the mist. Searching for Haeun\'s final piece.',
          to3Btn: 'Run to the Train Station'
        }
      },
      characters: {
        narrator: 'Narrator',
        me: 'Me (Art Club Junior)',
        taewoo: 'Taewoo Kim (Club President)',
        haeun: 'Haeun Seo (Text / Letter)',
        woojin: 'Woojin Jung (Art Instructor)',
        jimin: 'Jimin Han (Classmate)',
        dohyun: 'Dohyun Song (Station Attendant)',
        soyul: 'Soyul Lee (Photo Club)',
        minjae: 'Minjae Park (Freshman)'
      },
      clues: {
        fake_sms: {
          title: 'Suspicious Text from "Haeun"',
          desc: '"Bring my painting <Platform at 7:40> to Cafe Mono near the art academy by 7 PM tonight." — Unknown number.'
        },
        group_chat: {
          title: 'Art Club Group Chat',
          desc: 'Soyul (5:50 PM photo: clear sunset, painting intact) / Minjae (6:10 PM: painting still there before rain started).'
        },
        blue_shoe: {
          title: 'Taewoo\'s Sneaker Sole',
          desc: 'Rainwater from after 6:10 PM mixed with blue acrylic paint from the art room floor.'
        },
        original_usb: {
          title: 'Original USB & Mono Receipt',
          desc: 'Found inside Haeun\'s locked art room cabinet (740), revealed by a thin note taped behind the frame.'
        },
        mono_receipt: {
          title: 'Crumpled Mono Receipt on the Floor',
          desc: 'Picked up by Dohyun after bumping someone in the dark. Shows [Member Points: 010-****-7402] (Woojin\'s last 4 digits, confirmed by Jimin), timestamp 19:19:12 (1 min before blackout), and the 19:00–19:15 20% discount missing.'
        },
        dohyun_keys: {
          title: 'Dohyun\'s Jingling Keys',
          desc: 'Throughout the blackout, metallic jingling came from the entrance where Dohyun checked the breaker—clearing him and foreshadowing the train station clue.'
        },
        kiosk_slip: {
          title: 'Woojin\'s Kiosk Slip-up',
          desc: 'Claimed he saw Jimin under the "kiosk screen glow" during the blackout (19:20–19:25) when power was out.'
        },
        cctv_watch: {
          title: 'Backup CCTV: 7:23 Watch',
          desc: '3-second B&W clip reveals Woojin\'s wristwatch stopped at 7:23 as a hand reaches into the bag.'
        },
        station_loop: {
          title: 'Waiting Hall Clues (Umbrellas & Poster)',
          desc: '4 umbrellas with a blue ribbon ([4]) and the festival poster pointing to Locker #07 with bold digits [7] and [0] spell out 740.'
        },
        speed_calc: {
          title: '1.2km Travel Proof (19:43)',
          desc: '1.2km takes 18 mins on foot. Leaving after the blackout (19:25) means arriving no earlier than 19:43.'
        },
        copy_usb: {
          title: 'Backup USB & Haeun\'s Letter',
          desc: 'Contains original timelapse, metadata, and video of Woojin\'s backroom deal with a powerful local donor.'
        }
      },
      stage1: {
        hook: {
          sceneGuide: '[Webtoon Panel 1-1] After-school art room in warm sunset and raindrops. The easel for <Platform at 7:40> is empty, with a fresh smear of blue acrylic on the floor.',
          timeBadge: '18:30 · 30 mins left',
          smsSender: 'Unknown Number',
          smsTime: 'Today 6:15 PM',
          smsBody: 'Sorry for the rush. Could you bring my painting <Platform at 7:40> to Cafe "Mono" near the art academy by 7 PM tonight? Please keep it between us. — Haeun',
          speaker: 'me',
          dialogue: 'Haeun\'s painting for tomorrow\'s festival is gone! And this text… did she really send this?',
          actionBtn: 'Check Art Club Group Chat'
        },
        chat: {
          sceneGuide: '[Webtoon Panel 1-2] Checking the Art Club group chat on the phone.',
          chatTitle: '🎨 Cheongun Art Club (6)',
          messages: [
            {
              sender: 'Soyul Lee (Photo Club)',
              time: '5:50 PM',
              text: 'Snapped <Platform at 7:40> for tomorrow\'s brochure! The sunny sunset outside made it look gorgeous ☀️',
              photoTag: '📷 [Photo 17:50] Blue platform painting on easel + clear sunset window'
            },
            {
              sender: 'Minjae Park (Freshman)',
              time: '6:10 PM',
              text: 'Just finished cleaning and locked up! Straightened Haeun\'s painting on the easel for tomorrow\'s festival too 😊 Ugh, it just started pouring outside ☔'
            }
          ],
          speaker: 'me',
          dialogue: 'Clear at 5:50, and still here at 6:10 when Minjae left. Someone entered after the rain started at 6:10!',
          actionBtn: 'Search the Hallway'
        },
        confront: {
          sceneGuide: '[Webtoon Panel 1-3] Rainy school hallway. Club president Taewoo stands nervously holding a folded umbrella with a shoulder bag.',
          speaker: 'taewoo',
          dialogue: 'Oh, you\'re still at school this late? Sorry I couldn\'t help set up for the exhibition today—I had an errand for a teacher. I just grabbed my umbrella from my homeroom and I\'m heading home now.',
          question: '(Something feels off… let\'s inspect the image closely.)',
          foundText: '"Look at your sneakers… rainwater and the blue acrylic paint from the art room floor!"',
          hint: '(Look lower down… rain started after 6:10.)',
          wrongFeedback: 'Hmm… nothing unusual there. Maybe look lower down?'
        },
        ally: {
          sceneGuide: '[Webtoon Panel 1-4] Two phones side by side—both received the exact same text from the unknown number.',
          speaker: 'taewoo',
          dialogue: '…Sorry. I got a text from Haeun, so I was secretly grabbing the painting.',
          speaker2: 'me',
          dialogue2: '…Wait, I got the exact same text. This number, right?',
          speaker3: 'taewoo',
          dialogue3: 'What?! I wasn\'t the only one…? Hold on—when I pulled the frame out, I saw a thin note taped to the back.',
          actionBtn: 'Follow the Note to the Art Room Cabinet'
        },
        lock: {
          sceneGuide: '[Webtoon Panel 1-5] Haeun\'s personal art room cabinet sealed with a 3-digit padlock, alongside the thin geometric-shape note from behind the frame.',
          speaker: 'me',
          dialogue: 'The note points right to Haeun\'s old art room cabinet! It\'s locked with a 3-digit dial—let\'s crack the shape code.',
          tagTitle: 'Frame Note · Haeun\'s Cabinet Code',
          ruleText: 'Rule: ■ + 1  /  ▲ × 2  /  ● = 0',
          shapesLabel: 'Count the shapes left to right for the 3-digit code',
          inputPlaceholder: '3 digits',
          submitBtn: 'Try opening it',
          hint: 'Taewoo: "Left to right—6 squares plus 1 is 7, 2 triangles times 2 is 4… and circles are always 0!"',
          wrongFeedback: 'Click—still locked. Taewoo: "Let\'s double-check the order: ■ → ▲ → ●."'
        },
        clear: {
          sceneGuide: '[Webtoon Panel 1-6] The cabinet padlock clicks open at "7-4-0". Inside: a blue-labeled original USB and a faded Cafe "Mono" receipt.',
          speaker: 'taewoo',
          dialogue: '740… just like 7:40! Inside is a USB and… wait, a Cafe "Mono" receipt from that text—dated a year ago, the night Haeun left. Let\'s go before 7… could it really be Haeun?',
          actionBtn: 'Go to Cafe "Mono"'
        }
      },
      stage2: {
        arrive: {
          sceneGuide: '[Webtoon Panel 2-1] Rain lashes the windows of Self-Serve Cafe "Mono" at 7:00 PM. Classmate Jimin, art instructor Woojin, and station attendant Dohyun—with a heavy keyring clipped to his belt—are inside.',
          speaker0: 'jimin',
          dialogue0: 'Oh? Taewoo, you\'re here too? This is Mr. Jung Woojin—our art instructor from the academy Haeun and I used to attend.',
          speaker: 'woojin',
          dialogue: 'Nice to meet you. Jimin mentioned Haeun\'s painting is going up again tomorrow. Bringing it out in this downpour?',
          speaker2: 'me',
          dialogue2: '(Glancing at the iced Americano and hot latte on Woojin\'s table, whispering to Taewoo) "Wait… isn\'t he the instructor from the plagiarism rumor at Haeun\'s academy last year? Why would Haeun call us here… and what\'s on the USB she hid in her cabinet? I tucked it in my front bag pocket." — At the next table, Woojin\'s eyes turn cold.',
          actionBtn: 'Minutes later, at 19:20…'
        },
        blackout: {
          sceneGuide: '[Webtoon Panel 2-2] A flash of lightning—and the cafe goes dark! Customers turn on phone flashlights. Taewoo and I get up to check on Jimin, but briefly lose sight of her in the dark crowd.',
          speaker: 'me',
          dialogue: 'The lights went out! We tried to reach Jimin, but lost sight of her in the dark crowd… then someone moved, and—thud!—a sudden bump right before quiet.',
          actionBtn: 'Check the Bag When Lights Return'
        },
        bagEmpty: {
          sceneGuide: '[Webtoon Panel 2-2B] 19:25, lights flicker back on. My backpack pocket is unzipped wide open and empty—and station attendant Dohyun is picking up a receipt right beside it.',
          speaker: 'taewoo',
          dialogue: 'Lights are back! Wait… your front pocket is open! Haeun\'s USB is gone! Excuse me, sir—why are you right beside our bag?',
          speaker2: 'dohyun',
          dialogue2: 'Easy there. I went straight to the front door to check the breaker when the lights died. Heading back, I bumped into someone who dropped this receipt.',
          actionBtn: 'Check Mr. Song\'s Story'
        },
        dohyunCheck: {
          sceneGuide: '[Webtoon Panel 2-2C] Dohyun stands beside the bag holding the crumpled receipt with a calm, reassuring gaze.',
          speaker: 'dohyun',
          dialogue: 'I walked over to check the breaker by the front door, and bumped into someone on my way back.',
          question: '(That metallic jingle during the blackout… let\'s check the image closely.)',
          foundText: '"Those keys on his belt! They were jingling far over by the front door at the exact moment my bag unzipped!"',
          hint: '(Look closely around his uniform belt loop.)',
          wrongFeedback: 'Hmm… nothing suspicious there. Look closer at his uniform.'
        },
        receipt: {
          sceneGuide: '[Webtoon Panel 2-3] The crumpled Cafe "Mono" receipt Dohyun handed us shows [Points: 010-****-7402] at the bottom. Jimin quietly alerts Taewoo and me.',
          speaker: 'jimin',
          dialogue: 'Taewoo, 7402 at the bottom… isn\'t that Mr. Jung\'s phone number?',
          speaker2: 'me',
          dialogue2: '"Mr. Jung, is 7402 your number on this receipt?"',
          speaker3: 'woojin',
          dialogue3: 'Tch… fine, it\'s mine! I dropped it passing by at 19:10. I never moved during the blackout!',
          receiptHeader: 'SELF-SERVE CAFE MONO',
          receiptDate: 'TIME: 2026-10-23  19:19:12',
          receiptItems: [
            { name: 'Iced Americano', price: '4,500 KRW' },
            { name: 'Hot Cafe Latte', price: '5,500 KRW' }
          ],
          receiptNotice: '* Rainy Time Sale (19:00–19:15): 20% Auto-Discount',
          receiptTotal: 'TOTAL: 10,000 KRW',
          receiptMember: 'Member Points: 010-****-7402',
          prompt: 'Tap the exact line on the receipt that breaks Mr. Jung\'s 19:10 alibi!',
          choices: [
            { id: 'wrong1', text: '"You ordered two coffees all by yourself?"' },
            { id: 'correct', text: '"It says 19:19:12—one minute before the blackout, not 19:10! And the 19:00–19:15 20% discount is missing."' },
            { id: 'wrong2', text: '"The cafe name is printed in English…?"' }
          ],
          hint: 'Taewoo: "He swore it was from 19:10. Check the timestamp (19:19:12) and the 19:00–19:15 time sale discount!"',
          wrongFeedback: 'Woojin: "That\'s hardly a reason to suspect me. Look closer." (Hmm, I missed the real point.)'
        },
        kiosk: {
          sceneGuide: '[Webtoon Panel 2-4] Exposed by Jimin, Woojin glares at her and tries to shift the blame.',
          speaker: 'woojin',
          thought: '(Tch… even you\'re turning on me, Jimin?)',
          dialogue: 'Don\'t look at me—Jimin\'s the suspicious one! I saw it clearly during the blackout.',
          testimonyTitle: 'WOOJIN\'S TESTIMONY — Tap the impossible statement',
          statements: [
            { id: 'w1', text: '"Right after the blackout, everyone turned on their phone flashlights."' },
            { id: 'w2', text: '"I was startled too, just glancing around from my table."' },
            { id: 'correct', text: '"That\'s when I saw Jimin hovering by the order number on the kiosk screen, heading toward your bag."' },
            { id: 'w3', text: '"Everyone else was too distracted, but I saw it with my own eyes."' }
          ],
          foundText: '"Phone flashlights work without power—but the kiosk screen was completely dead! How could you see an order number on it?"',
          hint: '(During a blackout, only battery-powered devices like phone flashlights work. Which line mentions something plugged into wall power?)',
          wrongFeedback: 'Hmm… that part could actually happen in a blackout. Let\'s press another line.'
        },
        cctv: {
          sceneGuide: '[Webtoon Panel 2-5] Backup-battery CCTV monitor showing a 3-second monochrome clip.',
          speaker: 'taewoo',
          dialogue: 'The backup CCTV caught 3 seconds during the blackout! Scrub through the frames and tap the crucial clue directly!',
          prompt: 'Check each frame and tap the decisive clue on screen.',
          foundText: '"At 19:23 during the blackout… that classic wristwatch under the sleeve belongs to Mr. Jung!"',
          frames: [
            { time: '00:01', label: '19:22:58', desc: '19:22:58' },
            { time: '00:02', label: '19:23:01', desc: '19:23:01' },
            { time: '00:03', label: '19:23:03', desc: '19:23:03' }
          ],
          hint: '(Check frame 00:02 and look closely around the sleeve and wrist reaching toward the bag.)',
          wrongFeedback: 'Nothing decisive here… try checking another second or tapping another spot.'
        },
        confront: {
          sceneGuide: '[Webtoon Panel 2-5B] Caught dead to rights by the wristwatch clip, Woojin\'s expression turns icy.',
          speaker1: 'me',
          dialogue1: 'Even your watch is on tape! You sent that fake text pretending to be Haeun, just to get rid of her painting before tomorrow\'s festival!',
          speaker2: 'woojin',
          dialogue2: 'Sharp guess. Yes, I only meant to deal with the painting—until I overheard you whispering about a USB from her art room cabinet.',
          speaker3: 'taewoo',
          dialogue3: 'Stealing the USB won\'t save you! We still have the original painting. Once experts test the pigment and age, your plagiarism will be exposed!',
          actionBtn: 'Watch How Mr. Jung Reacts'
        },
        escape: {
          sceneGuide: '[Webtoon Panel 2-6] Woojin smirks coldly and flees into the storm. Station attendant Dohyun steps forward warmly.',
          speaker: 'woojin',
          dialogue: '"Expert appraisal? How naive. That takes months to prove… In the end, whoever survives last becomes the original."',
          speakerMid: 'taewoo',
          dialogueMid: '(Before we can stop him, Woojin bolts into the pouring rain.) "Damn it, we lost him! We didn\'t even check what was on that USB…"',
          speaker2: 'dohyun',
          dialogue2: 'Don\'t worry. There\'s something he doesn\'t know. A year ago, Haeun entrusted me with a backup USB. It\'s in a locker at the 7:40 train platform.',
          actionBtn: 'Race to the Train Station'
        }
      },
      stage3: {
        intro: {
          sceneGuide: '[Webtoon Panel 3-1] Misty train platform. The malfunctioning departure board blinks at "7:40" as a clear jingle of keys echoes behind the PA announcement.',
          speaker: 'me',
          dialogue: 'We\'re here! …Wait, that departure board is blinking—frozen at 07:40 like it\'s broken. Mr. Song said Haeun locked the locker herself a year ago, leaving hints in the waiting hall for friends who truly came looking. And did you hear keys jingle behind the PA just now?',
          actionBtn: 'Search the Waiting Hall for Hints'
        },
        loopUI: {
          boardLabel: 'LAST TRAIN · DISPLAY FROZEN',
          statusHint: 'Loop through the 3 areas in the fog and find all 3 clues.',
          locations: {
            end: 'Platform End',
            bench: 'Waiting Bench',
            gate: 'Notice Board'
          },
          zoneHint: {
            end: 'Keys jingled behind the announcement… tap the platform pillar to check.',
            bench: 'Tap around the waiting bench to look for anything left behind.',
            gate: 'Tap the notice board on the waiting hall wall.'
          },
          progressLabel: 'Clues Found',
          endFound: 'A note on the pillar! "To those seeking the truth. The locker code is the time I cherished most."',
          umbrellaFound: 'Four umbrellas with a blue ribbon—there\'s a tiny [4] written inside the ribbon!',
          posterFound: 'The festival poster points to Locker [#07], with bold digits [7] and [0]!',
          wrongTap: 'Nothing unusual here… take a closer look around this spot.',
          nextZoneBtn: 'Move to Next Area →',
          loopBackBtn: 'Walk On Through the Fog →',
          loopMsg: 'The fog is so thick we looped right back to the platform end… we must have missed a clue.',
          posterTitle: 'Cheongun Art Festival · Locker #07',
          posterBody: 'Highlighted: Platform at [ 7 ]:4[ 0 ]',
          proceedCalcBtn: 'All 3 Clues Found! → Check Locker #07 (Route Check)'
        },
        loopEvents: {
          end: [
            {
              sceneGuide: '[Webtoon Panel 3-2A] Foggy platform end. A crackling PA announcement plays—followed by the gentle jingle of keys.',
              speaker: 'narrator',
              dialogue: 'PA: "The 7:40 last train…" — Behind the static, a clear jingle of keys echoes. Dohyun\'s trail!'
            },
            {
              sceneGuide: '[Webtoon Panel 3-2B] A small note taped to the pillar: "To those seeking the truth. The code is Haeun\'s cherished time."',
              speaker: 'taewoo',
              dialogue: 'The jingling keys led from the bench toward the notice board! The locker number must be there.'
            }
          ],
          bench: [
            {
              sceneGuide: '[Webtoon Panel 3-3A] Rain-streaked wooden bench with 2 clear umbrellas.',
              speaker: 'me',
              dialogue: 'Two clear umbrellas on the bench. Let\'s check the other spots and loop back.'
            },
            {
              sceneGuide: '[Webtoon Panel 3-3B] Back at the bench—now there are 4 umbrellas, and the fourth handle has a blue ribbon marked [4]!',
              speaker: 'taewoo',
              dialogue: 'Whoa, there were 2 before—now there are 4! And a blue ribbon with [4] on the handle!'
            }
          ],
          gate: [
            {
              sceneGuide: '[Webtoon Panel 3-4A] Waiting hall notice board with a faded school festival poster.',
              posterTitle: 'Cheongun Art Festival',
              posterBody: 'Featured: Haeun Seo <Platform at 7:40> / Opens 7 PM',
              speaker: 'me',
              dialogue: 'Our school festival poster is up here. Let\'s take another closer look after looping.'
            },
            {
              sceneGuide: '[Webtoon Panel 3-4B] As the mist clears, bold painted digits [7] and [0] stand out on the poster—pointing to Locker #07!',
              posterTitle: 'Cheongun Art Festival · Locker #07',
              posterBody: 'Highlighted: Platform at [ 7 ]:4[ 0 ]',
              speaker: 'me',
              dialogue: 'Locker #07! Combine [7] and [0] from the poster with [4] from the bench umbrellas…!'
            }
          ]
        },
        calc: {
          sceneGuide: '[Webtoon Panel 3-5] Station map sign: "Cafe Mono → Train Station: 1.2 km (18 min walk)".',
          speaker: 'taewoo',
          dialogue: 'Wait—could Woojin have beaten us here before 7:40? If he left right after the blackout ended at 19:25…',
          infoBox: 'Distance: 1.2 km  |  Walking Speed: 4 km/h (18 mins)  |  Blackout Ended: 19:25',
          question: 'If he left right when power returned at 19:25… when could he get here?',
          choices: [
            { id: 'wrong1', text: '"19:37—he\'d already be waiting here."' },
            { id: 'correct', text: '"19:43! No way he beat 7:40. The locker\'s still safe!"' },
            { id: 'wrong2', text: '"Around 19:39—cutting it close before 7:40."' }
          ],
          hint: 'Taewoo: "Add 18 minutes to 25… that\'s 43, right? Way past 7:40!"',
          wrongFeedback: 'Taewoo: "Hold on, let\'s redo the math—19:25 plus 18 minutes!"'
        },
        locker: {
          sceneGuide: '[Webtoon Panel 3-6] Station Locker #07 with a 3-digit dial.',
          speaker: 'me',
          dialogue: 'Woojin couldn\'t arrive before 19:43! Let\'s unlock Locker #07 using the clues.',
          inputPlaceholder: '3-digit code',
          submitBtn: 'Open Locker #07',
          hint: 'Taewoo: "Poster [7], umbrellas [4], poster [0]… same 740 as her art room cabinet!"',
          wrongFeedback: 'Locked tight. Taewoo: "Try the poster digits, the umbrella count—Haeun\'s 7:40."'
        },
        ending: {
          sceneGuide: '[Webtoon Panel 3-7] Inside Locker #07: the backup USB and Haeun\'s neat handwritten letter. On the laptop screen, the deal video freezes on a familiar face.',
          letterTitle: 'Haeun\'s Letter',
          letterBody: 'To my juniors who truly searched for my painting.\nI had to move suddenly for my dad\'s transfer, but my 7:40 still lives in that art room.\nInside this USB are my timelapse, date metadata, and a video of Instructor Jung making a deal with a stranger.\nPlease help my painting hang under its true name. — Haeun',
          revelationSpeaker: 'taewoo',
          revelationDialogue: 'Wait… the man in this video isn\'t a stranger—he\'s the CEO of Haeun\'s father\'s company, a powerful local donor! Her family\'s transfer wasn\'t a coincidence… it was retaliation!',
          finaleBtn: 'Reveal the Truth (Ending)'
        },
        finale: {
          sceneGuide: '[Webtoon Panel 3-8] The rain stops. The station board softly flips from "7:40" to "7:41" as warm golden headlights of the last train illuminate the platform.',
          speaker: 'me',
          dialogue: 'The frozen 7:40 finally moved to 7:41. Tomorrow, Haeun\'s painting will hang under her true name.',
          cardBtn: 'View Detective Rank Card'
        }
      },
      result: {
        title: 'Case Solved!',
        rankLabel: 'Detective Rank',
        timeLabel: 'Clear Time',
        hintLabel: 'Hints Used',
        hintUnit: '',
        saveCardBtn: 'Save Rank Card (PNG)',
        shareBtn: 'Copy Result Text',
        copiedToast: 'Result copied to clipboard!',
        episodeBadge: 'Art Club Case Files · Episode 1 Complete',
        nextEpisodeTitle: 'NEXT EPISODE · "Sheet Music of 4:15 PM"',
        nextEpisodeDesc: 'A missing competition score before the music room closes. See you in the next case!',
        surveyBtn: 'EP.02 Alert & Quick Survey (30s)',
        replayBtn: 'Play Again from Start'
      }
    }
  };

  global.LANG_DATA = LANG_DATA;
})(window);
