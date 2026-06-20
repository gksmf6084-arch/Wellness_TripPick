/* ============================================================
   TRIPPICK — WELLNESS SEARCH ENGINE v3.0
   8대 바이오헬스 테마 정밀 감지 + 영양 뱃지 + 리워드 시스템
   ============================================================
   로드 순서: app-ui.js → bookmark.js → wellness-search.js (마지막)
   ============================================================ */
'use strict';

/* ────────────────────────────────────────────────────────────────
   1. 마스터 웰니스 데이터베이스 (8대 테마)
   ──────────────────────────────────────────────────────────────── */
const wellnessDatabase = {

  /* ① 당뇨 케어 */
  diabetes: {
    keywords: ['당뇨', '저당식', '혈당', '저탄수화물', '혈당관리', '당류'],
    themeTitle: '🩺 의사 추천! 혈당 걱정 없는 안심 웰빙 투어',
    themeColor: '#43CFBB',
    themeBg:    'rgba(67,207,187,0.12)',
    themeBorder:'rgba(67,207,187,0.35)',
    themeIcon:  '🩺',
    themeTag:   '당뇨 케어',
    description: '통곡물 밥과 신선한 당조고추로 구성된 혈당 스파이크 방지 안심 식단 및 치유의 숲 코스. 내분비과 전문의 감수 메뉴와 산림 치유 전문 지도사 동반 트레킹으로 혈당을 안정시키는 하루 코스입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🥗',
        name: '건강밥상 통곡물 전문점',
        location: '힐링 밸리 내',
        desc: '당조고추·현미·귀리로 구성된 혈당 스파이크 방지 안심 식단. 내분비과 전문의 감수 메뉴로 GI 지수 40 이하 식재료만 엄선.',
        badges: ['당류 0g', '식이섬유 12g', '저당식 인증'],
        badgeColor: '#43CFBB',
        rating: 4.9,
        reviewCount: 312,
        price: '15,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🍱',
        name: '저당 한정식 다이닝 "청보리"',
        location: '자연치유 마을',
        desc: '국내산 저당 식재료만 사용한 12찬 한정식. 혈당 지수(GI) 55 이하 식재료만 엄선하여 식후 혈당 급상승을 막습니다.',
        badges: ['GI 55 이하', '저당식 인증', '전통 발효'],
        badgeColor: '#43CFBB',
        rating: 4.8,
        reviewCount: 189,
        price: '28,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '🌲',
        name: '치유의 숲 피톤치드 트레킹',
        location: '국립 치유의 숲',
        desc: '혈당 안정에 효과적인 완만한 경사 45분 트레킹 코스. 산림 치유 전문 지도사 동반 진행.',
        badges: ['피톤치드 지수 高', '혈당 안정 코스'],
        badgeColor: '#22c55e',
        rating: 4.9,
        reviewCount: 445,
        price: '무료',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏡',
        name: '산림치유센터 힐링 스테이',
        location: '국립 산림복지단지',
        desc: '당뇨 환우를 위한 맞춤 식단 제공 숙박 패키지. 영양사 1:1 상담 서비스 및 혈당 측정 키트 제공.',
        badges: ['영양사 동행', '맞춤 식단 제공'],
        badgeColor: '#43CFBB',
        rating: 4.7,
        reviewCount: 98,
        price: '120,000원~',
        coin: 500,
      },
    ],
  },

  /* ② 고혈압 케어 */
  hypertension: {
    keywords: ['고혈압', '저염식', '혈압', '싱겁게', '저나트륨', '나트륨'],
    themeTitle: '❤️ 혈관이 편안한 저염 리프레시 투어',
    themeColor: '#ef4444',
    themeBg:    'rgba(239,68,68,0.10)',
    themeBorder:'rgba(239,68,68,0.30)',
    themeIcon:  '❤️',
    themeTag:   '고혈압 케어',
    description: '천연 육수로만 간을 해 나트륨을 기존 대비 70% 줄인 고품격 저염 한정식 및 완만한 평지 산책로 동선으로 구성된 혈관 건강 투어입니다. 심장내과 영양사 감수 메뉴 제공.',
    places: [
      {
        type: 'restaurant',
        emoji: '🍲',
        name: '저염 천연육수 한정식 "담백원"',
        location: '전통 마을 내',
        desc: '다시마·멸치·표고 천연 육수로만 간을 해 나트륨을 70% 줄인 12첩 한정식. 심장내과 영양사 감수.',
        badges: ['나트륨 210mg 이하', '저염 특화식', '천연육수'],
        badgeColor: '#ef4444',
        rating: 4.8,
        reviewCount: 267,
        price: '32,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🥗',
        name: '나트륨 제로 샐러드 바 "그린힐"',
        location: '힐링 타운',
        desc: '칼륨이 풍부한 바나나·시금치·아보카도 샐러드 전문점. 혈압 강하에 도움되는 DASH 식단 적용.',
        badges: ['나트륨 200mg 이하', 'DASH 다이어트', '칼륨 풍부'],
        badgeColor: '#ef4444',
        rating: 4.7,
        reviewCount: 156,
        price: '18,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '🚶',
        name: '혈압 완화 평지 산책로 투어',
        location: '호수공원 둘레길',
        desc: '심박수 부담 없는 완만한 평지 60분 산책 코스. 혈압 강하 효과가 검증된 표준 운동 강도로 진행.',
        badges: ['경사도 0°', '혈압 안정 코스'],
        badgeColor: '#22c55e',
        rating: 4.8,
        reviewCount: 389,
        price: '무료',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏨',
        name: '온천 저염 스파 리조트',
        location: '천연 온천 마을',
        desc: '혈압 완화에 탁월한 천연 미네랄 온천. 저염 조식 풀패키지 포함. 혈압계 객실 비치.',
        badges: ['미네랄 온천', '저염 조식 포함'],
        badgeColor: '#ef4444',
        rating: 4.9,
        reviewCount: 203,
        price: '150,000원~',
        coin: 500,
      },
    ],
  },

  /* ③ 다이어트 */
  diet: {
    keywords: ['다이어트', '체중 감량', '살빼기', '샐러드', '바디프로필', '체지방', '칼로리'],
    themeTitle: '🏃‍♂️ 칼로리 다운, 에너지는 업! 다이어트 캠프 투어',
    themeColor: '#f97316',
    themeBg:    'rgba(249,115,22,0.10)',
    themeBorder:'rgba(249,115,22,0.30)',
    themeIcon:  '🏃‍♂️',
    themeTag:   '다이어트',
    description: '수비드 닭가슴살과 아보카도로 탄단지를 맞춘 450kcal 미만의 고단백 플레이트 맛집 및 소모 칼로리가 높은 트래킹 코스를 결합한 실전 다이어트 캠프 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🍗',
        name: '수비드 닭가슴살 전문점 "핏바디"',
        location: '피트니스 타운',
        desc: '수비드 기법으로 조리한 부드러운 닭가슴살과 아보카도 플레이트. 탄단지 황금 비율로 구성된 420kcal 고단백 식사.',
        badges: ['420kcal', '단백질 35g', '키토제닉'],
        badgeColor: '#f97316',
        rating: 4.8,
        reviewCount: 542,
        price: '13,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🥙',
        name: '그린 포케 & 샐러드 "바디랩"',
        location: '건강 식당가',
        desc: '연어·아보카도·퀴노아 포케 플레이트. 칼로리 450kcal 미만 보장, 매크로 영양소 태그 제공.',
        badges: ['440kcal', '오메가3 풍부', '저탄수화물'],
        badgeColor: '#f97316',
        rating: 4.7,
        reviewCount: 398,
        price: '15,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '⛰️',
        name: '고칼로리 버닝 산악 트래킹',
        location: '국립공원 북사면',
        desc: '1시간 기준 약 600kcal 소모가 가능한 중급 난이도 등산 코스. 전문 트레이너 동반.',
        badges: ['600kcal 소모', '지방 연소 최적'],
        badgeColor: '#22c55e',
        rating: 4.9,
        reviewCount: 721,
        price: '무료',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏋️',
        name: '피트니스 호텔 "바디캠프"',
        location: '스포츠 리조트',
        desc: '24시간 개방 헬스장·수영장·체성분 측정기 완비. 다이어트 전용 식단 제공 패키지.',
        badges: ['24시간 피트니스', '체성분 분석'],
        badgeColor: '#f97316',
        rating: 4.8,
        reviewCount: 334,
        price: '110,000원~',
        coin: 500,
      },
    ],
  },

  /* ④ 건강식/디톡스 */
  healthyFood: {
    keywords: ['건강식', '보양식', '디톡스', '기력 회복', '비건', '유기농', '약선'],
    themeTitle: '🍃 몸 안의 독소를 비우는 프리미엄 건강식 투어',
    themeColor: '#22c55e',
    themeBg:    'rgba(34,197,94,0.10)',
    themeBorder:'rgba(34,197,94,0.30)',
    themeIcon:  '🍃',
    themeTag:   '디톡스',
    description: '유기농 약선 요리 전문점, 독소 배출을 돕는 로컬 비건 레스토랑 및 주변의 숲속 온천/스파 프로그램으로 구성된 프리미엄 건강식 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🌿',
        name: '유기농 약선 요리 "청기와"',
        location: '자연 농원 내',
        desc: '직접 재배한 유기농 재료로 만드는 전통 약선 요리. 면역력을 높이는 황기·당귀·홍삼 조합 메뉴.',
        badges: ['100% 유기농', '비건 인증', '면역력 증진'],
        badgeColor: '#22c55e',
        rating: 4.9,
        reviewCount: 287,
        price: '35,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🥬',
        name: '로컬 비건 레스토랑 "어스키친"',
        location: '도심 속 자연',
        desc: '지역 농부와 직거래한 제철 채소로 만드는 완전 비건 코스. 독소 배출 효과의 클렌즈 주스 포함.',
        badges: ['완전 비건', '클렌즈 주스', '농약 제로'],
        badgeColor: '#22c55e',
        rating: 4.8,
        reviewCount: 412,
        price: '28,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '♨️',
        name: '숲속 온천 & 디톡스 스파',
        location: '자연 온천 마을',
        desc: '피부 독소 배출에 효과적인 황토·머드 팩 프로그램. 음이온 풍부한 산림 온천 풀 입욕.',
        badges: ['음이온 온천', '황토 디톡스'],
        badgeColor: '#22c55e',
        rating: 4.8,
        reviewCount: 623,
        price: '30,000원~',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏯',
        name: '유기농 팜 스테이 "그린게이트"',
        location: '친환경 농장',
        desc: '직접 채소를 수확하고 조리하는 팜투테이블 숙박 체험. 유기농 조식 풀패키지 포함.',
        badges: ['팜투테이블', '유기농 조식'],
        badgeColor: '#22c55e',
        rating: 4.7,
        reviewCount: 156,
        price: '130,000원~',
        coin: 500,
      },
    ],
  },

  /* ⑤ 번아웃/멘탈 케어 */
  burnout: {
    keywords: ['스트레스', '번아웃', '우울', '힐링', '명상', '심리', '도파민', '멘탈'],
    themeTitle: '🧘 뇌를 쉬게 하는 도파민 디톡스 & 명상 투어',
    themeColor: '#a855f7',
    themeBg:    'rgba(168,85,247,0.10)',
    themeBorder:'rgba(168,85,247,0.30)',
    themeIcon:  '🧘',
    themeTag:   '번아웃 케어',
    description: '디지털 기기와 격리되어 뇌를 휴식하는 아날로그 숙소, 스트레스 완화용 프리미엄 테라피 티(Tea) 코스 및 싱잉볼 명상 세션으로 번아웃을 치유하는 힐링 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🍵',
        name: '테라피 티 살롱 "고요"',
        location: '한옥 마을',
        desc: '스트레스 완화에 효과적인 L-테아닌 풍부 말차와 캐모마일 블렌딩 티 코스. 심리상담사 큐레이션.',
        badges: ['L-테아닌 포함', '디지털 프리 존', '마음챙김'],
        badgeColor: '#a855f7',
        rating: 4.9,
        reviewCount: 489,
        price: '22,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '🔔',
        name: '싱잉볼 명상 & 마인드풀니스',
        location: '산사 명상원',
        desc: '티베트 싱잉볼 진동으로 뇌파를 알파파로 유도하는 60분 집중 명상 세션. 심리 치유 전문가 진행.',
        badges: ['알파파 유도', '스트레스 완화', '전문가 진행'],
        badgeColor: '#a855f7',
        rating: 4.9,
        reviewCount: 334,
        price: '35,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '📖',
        name: '아날로그 독서 & 도파민 디톡스',
        location: '숲속 라이브러리',
        desc: '스마트폰 반납 후 종이책만으로 보내는 완전 아날로그 반나절 프로그램. 도파민 재보정 효과.',
        badges: ['스마트폰 프리', '도파민 리셋'],
        badgeColor: '#a855f7',
        rating: 4.8,
        reviewCount: 267,
        price: '15,000원~',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏮',
        name: '디지털 디톡스 아날로그 한옥',
        location: '고요한 산중 마을',
        desc: 'TV·와이파이 없는 완전 아날로그 한옥 숙소. 자연의 소리만 가득한 뇌 휴식 최적 환경.',
        badges: ['디지털 프리 존', '명상 공간 완비'],
        badgeColor: '#a855f7',
        rating: 4.8,
        reviewCount: 198,
        price: '95,000원~',
        coin: 500,
      },
    ],
  },

  /* ⑥ 피로회복/아이케어 */
  eyecare: {
    keywords: ['피로', '거북목', '직장인', '안구건조', '눈 피로', '눈피로', '안구', '눈'],
    themeTitle: '👀 직장인 리프레시! 안구 건조 및 피로 타파 투어',
    themeColor: '#3b82f6',
    themeBg:    'rgba(59,130,246,0.10)',
    themeBorder:'rgba(59,130,246,0.30)',
    themeIcon:  '👀',
    themeTag:   '아이케어',
    description: '눈을 정화하는 숲 뷰 레스토랑, 루테인과 안토시아닌이 풍부한 제철 블루베리 특화 다이닝 및 거북목 교정 전문 테라피 스팟으로 구성된 직장인 맞춤 피로 타파 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🫐',
        name: '블루베리 아이케어 다이닝 "루테인"',
        location: '블루베리 농장 내',
        desc: '루테인·제아잔틴·안토시아닌이 풍부한 제철 블루베리 특화 다이닝. 안과 전문의 추천 식단.',
        badges: ['안토시아닌 풍부', '비타민A 보충', '루테인 고함유'],
        badgeColor: '#3b82f6',
        rating: 4.8,
        reviewCount: 378,
        price: '25,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🌄',
        name: '숲 뷰 레스토랑 "그린아이"',
        location: '녹음 가득한 언덕',
        desc: '탁 트인 초록 자연 뷰로 눈의 피로를 푸는 힐링 레스토랑. 눈 건강 비타민 특화 메뉴 제공.',
        badges: ['녹시율 90%', '눈 피로 완화'],
        badgeColor: '#3b82f6',
        rating: 4.7,
        reviewCount: 523,
        price: '18,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '💆',
        name: '거북목 교정 전문 테라피',
        location: '재활 웰니스 센터',
        desc: '거북목·일자목 교정 전문 물리치료사 1:1 케어. 스트레칭·근막 이완·자세 교정 60분 세션.',
        badges: ['거북목 교정', '전문 물리치료사'],
        badgeColor: '#3b82f6',
        rating: 4.9,
        reviewCount: 634,
        price: '45,000원~',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🌿',
        name: '안구 건조 케어 힐링 리조트',
        location: '공기 맑은 산속',
        desc: '가습기·공기청정기·블루라이트 차단 조명 완비. 아침 모닝 아이 마사지 서비스 포함.',
        badges: ['블루라이트 프리', '아이 마사지 포함'],
        badgeColor: '#3b82f6',
        rating: 4.8,
        reviewCount: 245,
        price: '125,000원~',
        coin: 500,
      },
    ],
  },

  /* ⑦ 머슬업/근성장 */
  muscle: {
    keywords: ['벌크업', '헬스', '단백질', '득근', '근육', '근성장', '프로틴', '스쿼트'],
    themeTitle: '💪 득근을 위한 고강도 프로틴 득근 투어',
    themeColor: '#eab308',
    themeBg:    'rgba(234,179,8,0.10)',
    themeBorder:'rgba(234,179,8,0.30)',
    themeIcon:  '💪',
    themeTag:   '머슬 업',
    description: '소고기 우둔살 스테이크, 신선한 연어 포케 플레이트 및 최고급 피트니스 짐(Gym)을 보유한 호텔/숙소 동선으로 구성된 고강도 근성장 전문 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🥩',
        name: '프리미엄 우둔살 스테이크 "머슬바"',
        location: '스포츠 타운',
        desc: '소고기 우둔살 200g 기준 단백질 55g 고함량 스테이크. 근성장 최적화 탄단지 조합 메뉴.',
        badges: ['단백질 55g 이상', '순수근육 벌크업', '고단백 저지방'],
        badgeColor: '#eab308',
        rating: 4.9,
        reviewCount: 687,
        price: '28,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🍣',
        name: '연어 포케 & 프로틴 바 "살몬핏"',
        location: '피트니스 몰',
        desc: '신선한 연어·참치·에다마메 포케 플레이트. 근육 회복 필수 BCAA 풍부. 운동 후 골든타임 식사.',
        badges: ['BCAA 풍부', '오메가3 고함유', '근육 회복'],
        badgeColor: '#eab308',
        rating: 4.8,
        reviewCount: 456,
        price: '18,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '🏋️',
        name: '프리미엄 퍼스널 트레이닝',
        location: '하이엔드 피트니스 센터',
        desc: '전 선수 출신 퍼스널 트레이너 1:1 고강도 웨이트 트레이닝 세션. 부위별 맞춤 프로그램.',
        badges: ['1:1 PT', '전 선수 출신 코치'],
        badgeColor: '#eab308',
        rating: 4.9,
        reviewCount: 834,
        price: '60,000원~',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🏨',
        name: '피트니스 풀빌라 "머슬하우스"',
        location: '스포츠 리조트',
        desc: '24시간 하이엔드 피트니스 짐·수영장·사우나 완비. 고단백 조식 포함. 체성분 분석 서비스.',
        badges: ['24시간 헬스장', '고단백 조식'],
        badgeColor: '#eab308',
        rating: 4.8,
        reviewCount: 312,
        price: '160,000원~',
        coin: 500,
      },
    ],
  },

  /* ⑧ 슬립 케어 */
  sleep: {
    keywords: ['불면증', '수면', '꿀잠', '숙면', '피곤', '수면장애', '멜라토닌', '잠'],
    themeTitle: '🌙 깊은 밤을 위한 프리미엄 딥 슬립 투어',
    themeColor: '#6366f1',
    themeBg:    'rgba(99,102,241,0.10)',
    themeBorder:'rgba(99,102,241,0.30)',
    themeIcon:  '🌙',
    themeTag:   '슬립 케어',
    description: '멜라토닌 분비를 돕는 락투카리움 풍부한 상추 샐러드 다이닝, 천연 아로마 테라피가 적용된 암막 숙면 객실 패키지로 구성된 프리미엄 딥 슬립 투어입니다.',
    places: [
      {
        type: 'restaurant',
        emoji: '🥬',
        name: '멜라토닌 촉진 상추 샐러드 "달빛정원"',
        location: '고요한 호숫가',
        desc: '락투카리움 풍부한 상추와 트립토판 식재료로 구성된 수면 유도 저녁 다이닝. 수면 클리닉 감수.',
        badges: ['멜라토닌 촉진', '아로마 테라피 포함', '트립토판 풍부'],
        badgeColor: '#6366f1',
        rating: 4.8,
        reviewCount: 423,
        price: '20,000원~',
        coin: 500,
      },
      {
        type: 'restaurant',
        emoji: '🍵',
        name: '숙면 허브티 카페 "문라이트"',
        location: '야경 뷰 카페',
        desc: '발레리안·라벤더·패션플라워 블렌딩 수면 유도 허브티 전문 카페. 취침 2시간 전 음용 권장.',
        badges: ['수면 유도 허브', '카페인 제로', '발레리안 루트'],
        badgeColor: '#6366f1',
        rating: 4.7,
        reviewCount: 312,
        price: '12,000원~',
        coin: 500,
      },
      {
        type: 'activity',
        emoji: '🌿',
        name: '천연 아로마 테라피 바디 케어',
        location: '아로마 스파 센터',
        desc: '라벤더·캐모마일 블렌딩 오일 전신 아로마 마사지. 수면 전 코르티솔 감소 효과 임상 입증.',
        badges: ['코르티솔 감소', '라벤더 아로마', '수면 전 케어'],
        badgeColor: '#6366f1',
        rating: 4.9,
        reviewCount: 556,
        price: '55,000원~',
        coin: 500,
      },
      {
        type: 'accommodation',
        emoji: '🌑',
        name: '암막 딥 슬립 객실 패키지',
        location: '수면 특화 부티크 호텔',
        desc: '완전 암막 커튼·소음 차단 특수 벽·수면 유도 백색소음 시스템. 수면 클리닉 인증 침구 완비.',
        badges: ['아로마 테라피 포함', '암막 인증 객실', '수면 클리닉 인증'],
        badgeColor: '#6366f1',
        rating: 4.9,
        reviewCount: 178,
        price: '140,000원~',
        coin: 500,
      },
    ],
  },
};

/* ────────────────────────────────────────────────────────────────
   2. 테마 감지 함수
   ──────────────────────────────────────────────────────────────── */
function detectWellnessTheme(query) {
  if (!query || query.trim() === '') return null;
  const q = query.trim().toLowerCase();

  for (const [themeKey, themeData] of Object.entries(wellnessDatabase)) {
    for (const kw of themeData.keywords) {
      if (q.includes(kw.toLowerCase())) {
        return { key: themeKey, ...themeData };
      }
    }
  }
  return null;
}

/* ────────────────────────────────────────────────────────────────
   3. 유틸: 장소 타입 변환
   ──────────────────────────────────────────────────────────────── */
function getTypeLabel(type) {
  const map = { restaurant: '식당', activity: '액티비티', accommodation: '숙소' };
  return map[type] || type;
}
function getTypeIcon(type) {
  const map = { restaurant: '🍽️', activity: '🏃', accommodation: '🛏️' };
  return map[type] || '📍';
}

/* ────────────────────────────────────────────────────────────────
   4. 유틸: hex → "r,g,b" 변환
   ──────────────────────────────────────────────────────────────── */
function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const n = parseInt(hex, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

/* ────────────────────────────────────────────────────────────────
   5. 개별 장소 카드 HTML 생성
   ──────────────────────────────────────────────────────────────── */
function renderPlaceCard(place, idx, theme) {
  /* 영양/인증 뱃지 (글래스모피즘) */
  const badgesHtml = place.badges.map(b => `
    <span class="ws-badge" style="
      background: rgba(${hexToRgb(place.badgeColor)}, 0.13);
      border: 1px solid rgba(${hexToRgb(place.badgeColor)}, 0.40);
      color: ${place.badgeColor};
    ">${b}</span>
  `).join('');

  /* 별점 */
  const fullStars = Math.floor(place.rating);
  const hasHalf   = place.rating % 1 >= 0.5;
  const starsHtml = '★'.repeat(fullStars) + (hasHalf ? '½' : '');

  const typeLabel = getTypeLabel(place.type);
  const typeIcon  = getTypeIcon(place.type);

  /* 카드 이름에 따옴표가 있을 경우 이스케이프 */
  const safeName  = place.name.replace(/'/g, '\\\'').replace(/"/g, '&quot;');

  return `
    <div class="ws-place-card" data-idx="${idx}" data-type="${place.type}">

      <!-- ── 왼쪽 스텝 패널 ── -->
      <div class="ws-card-step"
           style="background: linear-gradient(160deg, ${theme.themeBg}, rgba(0,0,0,0));
                  border-color: ${theme.themeBorder};">
        <span class="ws-step-num"  style="color:${theme.themeColor};">${String(idx + 1).padStart(2,'0')}</span>
        <span class="ws-step-emoji">${place.emoji}</span>
        <span class="ws-step-type" style="color:${theme.themeColor};">${typeIcon} ${typeLabel}</span>
      </div>

      <!-- ── 중앙 본문 ── -->
      <div class="ws-card-body">
        <div class="ws-card-header">
          <h3 class="ws-place-name">${place.name}</h3>
          <span class="ws-place-location">
            <i class="fas fa-map-marker-alt" style="color:${theme.themeColor};"></i>
            ${place.location}
          </span>
        </div>
        <p class="ws-place-desc">${place.desc}</p>

        <!-- 영양성분/인증 뱃지 (글래스모피즘) -->
        <div class="ws-badges-row">
          ${badgesHtml}
        </div>

        <!-- 평점 + 가격 -->
        <div class="ws-card-meta">
          <span class="ws-rating">
            <span class="ws-stars">${starsHtml}</span>
            <span class="ws-rating-num">${place.rating}</span>
            <span class="ws-review-count">(${place.reviewCount.toLocaleString()}개 리뷰)</span>
          </span>
          <span class="ws-price" style="color:${theme.themeColor}; font-weight:700;">${place.price}</span>
        </div>
      </div>

      <!-- ── 오른쪽 예약/리워드 패널 ── -->
      <div class="ws-card-action">
        <!-- 네온 민트 [바로 예약] 버튼 -->
        <button class="ws-reserve-btn"
                onclick="handleWellnessReserve(this, '${safeName}')">
          <i class="fas fa-calendar-check"></i>
          바로 예약
        </button>
        <!-- 리워드 안내 문구 -->
        <div class="ws-coin-hint">
          <i class="fas fa-coins ws-coin-icon-sm"></i>
          <span class="ws-coin-text">※ 완주/방문 시<br><strong>500 웰니스 코인 적립</strong></span>
        </div>
      </div>
    </div>
  `;
}

/* ────────────────────────────────────────────────────────────────
   6. 웰니스 플랜 렌더링 함수 (컨테이너에 주입)
   ──────────────────────────────────────────────────────────────── */
function renderWellnessPlan(theme, container) {
  const totalCoin = (theme.places.length * 500).toLocaleString();
  /* 첫 번째 장소의 location 기준으로 교통 정보 추출 */
  const destination = theme.places[0]?.location || '';

  const html = `
    <div class="ws-result-wrap" data-theme="${theme.key}" data-destination="${destination}">

      <!-- ══ 테마 헤더 배너 ══ -->
      <div class="ws-theme-banner"
           style="border: 1px solid ${theme.themeBorder};
                  background: linear-gradient(135deg, ${theme.themeBg} 0%, rgba(0,0,0,0) 100%);">
        <div class="ws-banner-top">
          <div class="ws-theme-icon-wrap">
            <span class="ws-theme-icon">${theme.themeIcon}</span>
          </div>
          <div class="ws-banner-info">
            <div class="ws-theme-tag"
                 style="color:${theme.themeColor};
                        background: rgba(${hexToRgb(theme.themeColor)},0.12);
                        border-color: ${theme.themeBorder};">
              ${theme.themeTag}
            </div>
            <h2 class="ws-theme-title">${theme.themeTitle}</h2>
          </div>
          <div class="ws-coin-total-badge">
            <span class="ws-coin-total-icon">⭐</span>
            <div class="ws-coin-total-info">
              <span class="ws-coin-total-label">최대 적립</span>
              <span class="ws-coin-total-num" style="color:${theme.themeColor};">${totalCoin}</span>
              <span class="ws-coin-total-unit">코인</span>
            </div>
          </div>
        </div>
        <p class="ws-theme-desc">${theme.description}</p>
        <div class="ws-theme-stats">
          <span class="ws-stat">
            <i class="fas fa-map-marker-alt" style="color:${theme.themeColor};"></i>
            ${theme.places.length}개 장소
          </span>
          <span class="ws-stat">
            <i class="fas fa-coins" style="color:#f59e0b;"></i>
            완주 시 ${totalCoin}코인 적립
          </span>
          <span class="ws-stat">
            <i class="fas fa-clock" style="color:${theme.themeColor};"></i>
            예상 소요 1일
          </span>
          <span class="ws-stat ws-transport-info">
            ${getTransportInfo(destination)}
          </span>
        </div>
      </div>

      <!-- ══ 장소 카드 목록 ══ -->
      <div class="ws-place-list">
        ${theme.places.map((place, idx) => renderPlaceCard(place, idx, theme)).join('')}
      </div>

      <!-- ══ 투어 완주 리워드 배너 ══ -->
      <div class="ws-reward-banner" style="border-color:${theme.themeBorder};">
        <div class="ws-reward-left">
          <span class="ws-reward-trophy">🏆</span>
          <div class="ws-reward-text">
            <div class="ws-reward-title">투어 완주 리워드</div>
            <div class="ws-reward-desc">
              모든 장소 방문 시
              <strong style="color:#43CFBB;">${totalCoin} 웰니스 코인</strong> 일괄 적립!
            </div>
          </div>
        </div>
        <div class="ws-reward-right">
          <div class="ws-reward-coin-num">⭐ ${totalCoin}</div>
          <div class="ws-reward-coin-unit">코인</div>
        </div>
      </div>

    </div>
  `;

  container.innerHTML = html;

  /* 카드 순차 등장 애니메이션 */
  requestAnimationFrame(() => {
    container.querySelectorAll('.ws-place-card').forEach((card, i) => {
      card.style.animationDelay = `${i * 90}ms`;
      card.classList.add('ws-card-enter');
    });
  });
}

/* ────────────────────────────────────────────────────────────────
   7. 검색 핸들러 (handleWellnessSearch)
   ──────────────────────────────────────────────────────────────── */
function handleWellnessSearch(query) {
  const resultArea    = document.getElementById('ws-result-area');
  const noResult      = document.getElementById('ws-no-result');
  const placeholder   = document.getElementById('ws-placeholder');

  if (!resultArea || !noResult || !placeholder) return;

  const theme = detectWellnessTheme(query);

  if (!theme) {
    /* ── 결과 없음 ── */
    placeholder.style.display  = 'none';
    resultArea.style.display   = 'none';
    resultArea.style.opacity   = '0';
    noResult.style.display     = 'flex';

    /* 검색어를 노 리절트 메시지에 반영 */
    const noMsgEl = noResult.querySelector('.ws-no-result-msg');
    if (noMsgEl) {
      noMsgEl.innerHTML = `<span style="font-size:2rem">🔍</span><br>
        <strong style="color:var(--ws-text-primary);font-size:0.95rem;">"${query}"</strong><br>
        <span style="color:var(--ws-text-secondary);font-size:0.8rem;">에 대한 웰니스 테마를 찾지 못했어요.<br>아래 키워드를 사용해보세요!</span>`;
    }
    return;
  }

  /* ── 결과 있음 ── */
  noResult.style.display      = 'none';
  placeholder.style.display   = 'none';
  resultArea.style.display    = 'block';
  resultArea.style.opacity    = '0';

  renderWellnessPlan(theme, resultArea);

  /* 페이드인 */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      resultArea.style.transition = 'opacity 0.45s ease';
      resultArea.style.opacity    = '1';
    });
  });
}

/* ────────────────────────────────────────────────────────────────
   8. 예약 버튼 클릭 핸들러
   ──────────────────────────────────────────────────────────────── */
function handleWellnessReserve(btn, placeName) {
  if (btn.disabled) return;

  btn.disabled = true;
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check"></i> 예약 완료!';
  btn.classList.add('ws-reserve-btn--done');

  /* 토스트 알림 */
  showWellnessToast(`✅ ${placeName} 예약 완료! ⭐ +500 웰니스 코인 적립`);

  /* 코인 파티클 */
  spawnCoinParticle(btn);

  /* 3초 후 원상복귀 */
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = originalHTML;
    btn.classList.remove('ws-reserve-btn--done');
  }, 3000);
}

/* ────────────────────────────────────────────────────────────────
   9. 토스트 알림
   ──────────────────────────────────────────────────────────────── */
function showWellnessToast(msg) {
  let toast = document.getElementById('ws-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ws-toast';
    toast.className = 'ws-toast';
    document.body.appendChild(toast);
  }

  toast.textContent = msg;
  toast.classList.remove('ws-toast--hide');
  toast.classList.add('ws-toast--show');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('ws-toast--show');
    toast.classList.add('ws-toast--hide');
  }, 3200);
}

/* ────────────────────────────────────────────────────────────────
   10. 코인 파티클 애니메이션
   ──────────────────────────────────────────────────────────────── */
function spawnCoinParticle(origin) {
  const rect = origin.getBoundingClientRect();
  const cx   = rect.left + rect.width  / 2;
  const cy   = rect.top  + rect.height / 2;

  for (let i = 0; i < 8; i++) {
    const coin = document.createElement('div');
    coin.className = 'ws-coin-particle';
    coin.textContent = '⭐';

    const angle  = (Math.random() * 360) * (Math.PI / 180);
    const dist   = 60 + Math.random() * 80;
    const tx     = Math.cos(angle) * dist;
    const ty     = Math.sin(angle) * dist - 40;
    const delay  = Math.random() * 200;
    const dur    = 700 + Math.random() * 400;

    coin.style.cssText = `
      position: fixed;
      left: ${cx}px;
      top:  ${cy}px;
      font-size: 1.1rem;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      --tx: ${tx}px;
      --ty: ${ty}px;
      animation: wsCoinFloat ${dur}ms ease-out ${delay}ms forwards;
    `;

    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), dur + delay + 100);
  }
}

/* ────────────────────────────────────────────────────────────────
   11. 이벤트 바인딩 초기화
   ──────────────────────────────────────────────────────────────── */
function initWellnessSearch() {
  const input  = document.getElementById('ws-search-input');
  const btn    = document.getElementById('ws-search-btn');
  const chips  = document.querySelectorAll('.ws-quick-chip');

  if (!input || !btn) return; /* DOM 미준비 시 스킵 */

  /* 이미 바인딩된 경우 중복 방지 */
  if (btn._wsInitialized) return;
  btn._wsInitialized = true;

  /* 검색 버튼 클릭 */
  btn.addEventListener('click', () => {
    const q = input.value.trim();
    if (q) handleWellnessSearch(q);
  });

  /* 엔터 키 */
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) handleWellnessSearch(q);
    }
  });

  /* 퀵 칩 클릭 */
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      /* data-kw 또는 data-keyword 모두 지원 */
      const kw = chip.dataset.kw || chip.dataset.keyword || chip.textContent.trim();
      input.value = kw;
      handleWellnessSearch(kw);
      /* 모든 칩 비활성화 후 현재 칩 활성화 */
      chips.forEach(c => c.classList.remove('ws-quick-chip--active'));
      chip.classList.add('ws-quick-chip--active');
    });
  });
}

/* ────────────────────────────────────────────────────────────────
   12. 코인 파티클 키프레임 주입 (JS로 @keyframes 삽입)
   ──────────────────────────────────────────────────────────────── */
(function injectCoinKeyframe() {
  if (document.getElementById('ws-coin-keyframe')) return;
  const style = document.createElement('style');
  style.id = 'ws-coin-keyframe';
  style.textContent = `
    @keyframes wsCoinFloat {
      0%   { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
      60%  { opacity: 0.9; }
      100% { opacity: 0; transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0.4); }
    }
  `;
  document.head.appendChild(style);
})();

/* ────────────────────────────────────────────────────────────────
   13. 초기화 트리거 (DOMContentLoaded + heroUnlocked 이벤트)
   ──────────────────────────────────────────────────────────────── */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWellnessSearch);
} else {
  initWellnessSearch();
}

/* heroUnlocked 커스텀 이벤트 대응 */
document.addEventListener('heroUnlocked', () => {
  setTimeout(initWellnessSearch, 250);
});

/* tab 전환 후 재시도 (app-ui.js가 탭을 다시 그릴 경우 대비) */
document.addEventListener('tabChanged', (e) => {
  if (e.detail && e.detail.tab === 'search') {
    setTimeout(initWellnessSearch, 100);
  }
});

/* ────────────────────────────────────────────────────────────────
   14. 출발지/목적지 라우트 선택기 (날짜 팝업 패턴)
   ──────────────────────────────────────────────────────────────── */

/* 출발지/목적지 전역 상태 (localStorage 유지) */
window.currentDeparture = (() => {
  try { return localStorage.getItem('tp_departure') || '대전'; } catch { return '대전'; }
})();

window.currentDestination = (() => {
  try { return localStorage.getItem('tp_destination') || ''; } catch { return ''; }
})();

/* 출발지 → 목적지 교통수단/비용 추정 테이블 */
const TRANSPORT_TABLE = {
  '서울':  { icon: '🚄', label: 'KTX',    cost: '27,600원~' },
  '부산':  { icon: '🚄', label: 'KTX',    cost: '59,800원~' },
  '제주':  { icon: '✈️', label: '항공',   cost: '70,000원~' },
  '대구':  { icon: '🚄', label: 'KTX',    cost: '20,900원~' },
  '광주':  { icon: '🚄', label: 'KTX',    cost: '38,500원~' },
  '대전':  { icon: '🚌', label: '버스',   cost: '무료 (현지)' },
  '인천':  { icon: '🚄', label: 'KTX',    cost: '31,000원~' },
  '강릉':  { icon: '🚄', label: 'KTX',    cost: '27,400원~' },
  '경주':  { icon: '🚄', label: 'KTX',    cost: '36,700원~' },
  '속초':  { icon: '🚌', label: '고속버스', cost: '20,700원~' },
  '전주':  { icon: '🚌', label: '고속버스', cost: '12,300원~' },
  '여수':  { icon: '🚄', label: 'KTX',    cost: '42,800원~' },
  '통영':  { icon: '🚌', label: '고속버스', cost: '18,500원~' },
  '춘천':  { icon: '🚌', label: '고속버스', cost: '13,800원~' },
};

/** 출발지 기준 교통 정보 문자열 반환 */
function getTransportInfo(destination) {
  const origin = window.currentDeparture || '대전';
  /* 출발지 = 목적지인 경우 */
  if (destination.includes(origin) || origin.includes(destination)) {
    return `🏠 현지 출발 · 교통비 없음`;
  }
  /* 목적지 키 매칭 */
  const key = Object.keys(TRANSPORT_TABLE).find(k => destination.includes(k));
  if (key) {
    const t = TRANSPORT_TABLE[key];
    return `${t.icon} ${origin} → ${key} ${t.label} · ${t.cost}`;
  }
  return `🚌 ${origin} 출발 · 교통비 별도`;
}

/* ──────────────────────────────────────────────────────────
   라우트 UI 헬퍼
   ────────────────────────────────────────────────────────── */

/** 출발지 표시 업데이트 */
function updateOriginDisplay() {
  const el = document.getElementById('ws-origin-display');
  if (el) {
    el.textContent = window.currentDeparture || '선택';
    el.classList.toggle('ws-val-placeholder', !window.currentDeparture);
  }
  /* 구 배지 호환 */
  const old = document.getElementById('ws-user-origin');
  if (old) old.textContent = window.currentDeparture;
}

/** 목적지 표시 업데이트 */
function updateDestDisplay() {
  const el = document.getElementById('ws-dest-display');
  if (el) {
    el.textContent = window.currentDestination || '선택';
    el.classList.toggle('ws-val-placeholder', !window.currentDestination);
  }
}

/** 교통 정보 뱃지 일괄 갱신 */
function refreshTransportBadges() {
  document.querySelectorAll('.ws-transport-info').forEach(el => {
    const dest = el.closest('.ws-result-wrap')?.dataset.destination || '';
    el.innerHTML = getTransportInfo(dest);
  });
}

/* ──────────────────────────────────────────────────────────
   initRouteSelector — 팝업 인터랙션 바인딩
   ────────────────────────────────────────────────────────── */
function initRouteSelector() {
  const originField  = document.getElementById('ws-origin-field');
  const destField    = document.getElementById('ws-dest-field');
  const originPopup  = document.getElementById('ws-origin-popup');
  const destPopup    = document.getElementById('ws-dest-popup');
  const originClose  = document.getElementById('ws-origin-close');
  const destClose    = document.getElementById('ws-dest-close');

  if (!originField || !destField || !originPopup || !destPopup) return;
  if (originField._routeInitialized) return;
  originField._routeInitialized = true;

  /* ── 초기 값 반영 ── */
  updateOriginDisplay();
  updateDestDisplay();

  /* ── 출발지 필드 active 칩 초기 반영 ── */
  originPopup.querySelectorAll('.ws-pc').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.val === window.currentDeparture);
  });

  /* ── 목적지 필드 active 칩 초기 반영 ── */
  if (window.currentDestination) {
    destPopup.querySelectorAll('.ws-pc').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.val === window.currentDestination);
    });
  }

  /* ── 팝업 열기/닫기 헬퍼 ── */
  function openPopup(popup, field) {
    popup.classList.add('ws-popup-open');
    field.classList.add('ws-field-open');
  }
  function closePopup(popup, field) {
    popup.classList.remove('ws-popup-open');
    field.classList.remove('ws-field-open');
  }
  function closeAll() {
    closePopup(originPopup, originField);
    closePopup(destPopup, destField);
  }

  /* ── 출발지 필드 클릭 ── */
  originField.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = originPopup.classList.contains('ws-popup-open');
    closeAll();
    if (!isOpen) openPopup(originPopup, originField);
  });

  /* ── 목적지 필드 클릭 ── */
  destField.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = destPopup.classList.contains('ws-popup-open');
    closeAll();
    if (!isOpen) openPopup(destPopup, destField);
  });

  /* ── 닫기 버튼 ── */
  originClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    closePopup(originPopup, originField);
  });
  destClose?.addEventListener('click', (e) => {
    e.stopPropagation();
    closePopup(destPopup, destField);
  });

  /* ── 팝업 내부 클릭 전파 차단 ── */
  originPopup.addEventListener('click', e => e.stopPropagation());
  destPopup.addEventListener('click', e => e.stopPropagation());

  /* ── 외부 클릭 닫기 ── */
  document.addEventListener('click', () => closeAll());

  /* ── 출발지 나라 버튼 (항상 한국만 표시 — 버튼은 UX용) ── */
  originPopup.querySelectorAll('.ws-country-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      originPopup.querySelectorAll('.ws-country-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  /* ── 목적지 나라 버튼 (나라 선택 → 해당 도시 표시) ── */
  destPopup.querySelectorAll('.ws-country-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const country = btn.dataset.country;

      /* 나라 버튼 active 토글 */
      destPopup.querySelectorAll('.ws-country-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      /* 한국 도시 그룹 show/hide */
      const koGroup = destPopup.querySelector('#ws-dest-city-group');
      if (koGroup) koGroup.style.display = (country === '한국') ? '' : 'none';

      /* 해외 칩 show/hide */
      destPopup.querySelectorAll('.ws-overseas-chips').forEach(el => {
        const chipCountry = el.id.replace('ws-dest-chips-', '');
        el.style.display = (chipCountry === country) ? 'flex' : 'none';
      });
    });
  });

  /* ── 출발지 도시 칩 선택 ── */
  originPopup.querySelectorAll('.ws-pc').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = chip.dataset.val;
      if (!val) return;

      /* 기존 active 제거 후 현재 칩 active */
      originPopup.querySelectorAll('.ws-pc').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      /* 전역 상태 업데이트 */
      window.currentDeparture = val;
      try { localStorage.setItem('tp_departure', val); } catch {}

      /* UI 업데이트 */
      updateOriginDisplay();
      refreshTransportBadges();

      /* 팝업 닫기 (150ms 딜레이 — 시각적 피드백 후) */
      setTimeout(() => closePopup(originPopup, originField), 150);
    });
  });

  /* ── 목적지 도시 칩 선택 ── */
  destPopup.querySelectorAll('.ws-pc').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = chip.dataset.val;
      if (!val) return;

      /* 기존 active 제거 후 현재 칩 active */
      destPopup.querySelectorAll('.ws-pc').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      /* 전역 상태 업데이트 */
      window.currentDestination = val;
      try { localStorage.setItem('tp_destination', val); } catch {}

      /* UI 업데이트 */
      updateDestDisplay();
      refreshTransportBadges();

      /* 팝업 닫기 */
      setTimeout(() => closePopup(destPopup, destField), 150);
    });
  });
}

/* ── 구 initDepartureBadge → initRouteSelector로 대체 ── */
function initDepartureBadge() {
  /* 구 prompt() 방식 배지는 삭제됨 — initRouteSelector로 위임 */
  initRouteSelector();
}

/* ── 라우트 셀렉터 초기화 트리거 ── */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initRouteSelector);
} else {
  initRouteSelector();
}
document.addEventListener('heroUnlocked', () => setTimeout(initRouteSelector, 300));
document.addEventListener('tabChanged', (e) => {
  if (e.detail && e.detail.tab === 'search') setTimeout(initRouteSelector, 150);
});
