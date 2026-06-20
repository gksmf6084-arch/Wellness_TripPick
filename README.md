# TripPick — 바이오헬스 & 웰니스 데이터 기반 개인화 여행 큐레이션 플랫폼

## 프로젝트 개요

**TripPick**은 스마트워치/생체 데이터와 AI 동선 엔진을 결합하여, 사용자의 현재 체력·스트레스 지수에 맞춤화된 웰니스 여행 플랜을 원클릭으로 생성하는 서비스입니다.

> "컨디션 체크는 TripPick이, 힐링은 당신이."

---

## 현재 완성된 기능

### 🎨 디자인 (100% 원본 복원)
- 글래스모피즘 UI (backdrop-filter, 반투명 카드)
- 배경 비디오 크로스페이드 (`hero-b.mp4`, `hero-c.mp4`, `hero-d.mp4`)
- 다크모드 완전 지원 (`html.dark-mode`)
- AOS (Animate On Scroll) 카드 애니메이션
- 모바일 앱 목업 프레임 (`.phone-mockup`)
- 완전 반응형 레이아웃

### 📝 텍스트 교체 (웰니스 테마 전환)

#### ✅ 완료된 섹션
| 섹션 | 상태 |
|------|------|
| 히어로 — 메인 카피 "컨디션 체크는 TripPick이, 힐링은 당신이." | ✅ |
| 히어로 — 서브 카피 (스마트워치 웰니스 테마) | ✅ |
| 히어로 — CTA 버튼 (fa-heartbeat + 웰니스 텍스트) | ✅ |
| 히어로 — 통계 라벨 (웰니스 케어 완료 / 스트레스 감소 지수 / 평균 분석 시간) | ✅ |
| 기능 6개 카드 전체 (생체 데이터 시너지 큐레이션 등) | ✅ |
| 이용 방법 Step 01 (컨디션 & 조건 입력) | ✅ |
| 이용 방법 Step 02 (웰니스 AI 매칭) | ✅ |
| 이용 방법 Step 03 (케어 확정 & 출발) | ✅ |
| 예산 가이드 섹션 제목 (웰니스 라이프스타일 등급) | ✅ |
| Tier 1~4 전체 (숙소/식사/코스 웰니스화) | ✅ |
| Wellness Check 섹션 | ✅ |
| CTA 밴드 + 푸터 웰니스 카피 | ✅ |

### 🔍 바이오헬스 웰니스 검색 엔진 (v3.0 — 최신)

#### 8대 테마 키워드 감지 & 플랜 렌더링
| # | 테마 | 대표 키워드 | 테마 색상 |
|---|------|------------|---------|
| ① | 당뇨 케어 | 당뇨, 저당식, 혈당, 저탄수화물 | `#43CFBB` |
| ② | 고혈압 케어 | 고혈압, 저염식, 혈압, 싱겁게 | `#ef4444` |
| ③ | 다이어트 | 다이어트, 체중 감량, 샐러드, 바디프로필 | `#f97316` |
| ④ | 건강식/디톡스 | 건강식, 보양식, 디톡스, 비건 | `#22c55e` |
| ⑤ | 번아웃/멘탈 | 스트레스, 번아웃, 힐링, 명상 | `#a855f7` |
| ⑥ | 피로/아이케어 | 피로, 거북목, 직장인, 눈 피로 | `#3b82f6` |
| ⑦ | 머슬업/근성장 | 벌크업, 헬스, 단백질, 득근 | `#eab308` |
| ⑧ | 슬립 케어 | 불면증, 수면, 꿀잠, 숙면 | `#6366f1` |

#### 영양성분/인증 뱃지 UI
- 각 카드 하단에 **글래스모피즘 배지** 렌더링
- 예: `[당류 0g]` `[식이섬유 12g]` `[저당식 인증]`
- `backdrop-filter: blur(8px)` + 테마별 rgba 배경/테두리

#### 웰니스 리워드 시스템
- 각 카드 우측 → **네온 민트 `[바로 예약]` 버튼**
  - `background: linear-gradient(135deg, #43CFBB, #2dd4bf)`
  - `box-shadow: 0 0 18px rgba(67,207,187,0.45)`
- 버튼 하단 → `※ 완주/방문 시 500 웰니스 코인 적립` 안내 문구
- 클릭 시:
  - 버튼 → 초록 예약완료 상태로 전환 (3초 후 복귀)
  - 토스트 알림 팝업
  - 🪙 코인 파티클 8개 폭발 애니메이션

### ⚙️ JavaScript 기능
- **Hero Lock**: 진입 시 스크롤 차단 → CTA 클릭 시 해제 + 탭 UI 노출
- **탭 전환**: 하단 내비 5탭 슬라이드 애니메이션
- **Demo 임베드**: `#demo` → `#demo-embed` 자동 이동
- **북마크(찜하기)**: MutationObserver 기반 하트 오버레이 + localStorage
- **웰니스 검색**: 입력/버튼/퀵칩 → 테마 감지 → 카드 순차 등장

---

## 파일 구조

```
index.html                  # 메인 SPA HTML
css/
  ├── style.css             # 166KB — 글래스모피즘 메인 스타일
  ├── app-ui.css            # 21KB — 앱 모드 UI (탭, 상태바)
  ├── bookmark.css          # 9.9KB — 북마크 오버레이
  └── wellness-search.css   # 22KB — 웰니스 검색 UI v3.0
js/
  ├── main.js               # 303KB — 히어로 락, AOS, 플래너
  ├── travelData.js         # 99KB — 국내 여행 데이터
  ├── overseas-data.js      # 295KB — 해외 여행 데이터
  ├── overseas-data-patch.js # 114KB — 데이터 패치 (61개 도시)
  ├── app-ui.js             # 11KB — UI 컨트롤러 (탭전환, hero CTA)
  ├── bookmark.js           # 17KB — 북마크 컨트롤러
  └── wellness-search.js    # 40KB — 웰니스 검색 엔진 v3.0
videos/
  ├── hero-b.mp4            # 8.3MB 배경 영상
  ├── hero-c.mp4            # 6.7MB 배경 영상
  └── hero-d.mp4            # 5.4MB 배경 영상
```

---

## 인증 시스템 (auth-system v2.0)

### localStorage 키
| 키 | 설명 |
|----|------|
| `tp_user` | 로그인 사용자 정보 (닉네임, 코인, joinedAt) |
| `tp_health` | 건강 온보딩 데이터 (성별/나이/질병/피로도/스트레스/테마) |
| `tp_plan_log` | 비로그인 플래닝 카운트 (월 3회 제한, 자동 월별 리셋) |

### 비로그인 플래닝 제한 흐름
1. 히어로 CTA(`heroCta`) 클릭 → `window.asCheckPlanLimit()` 호출
2. `tp_plan_log.count < 3` → 카운트 +1 후 통과
3. `tp_plan_log.count >= 3` → 차단, 글래스모피즘 제한 모달 팝업
4. 모달 내 `[로그인하러 가기]` → 가입/로그인 모달 오픈

### 12345678 즉시 가입/로그인
- 이메일 형식 검증 없음 (`type="text"`, `required` 없음)
- 비밀번호 `12345678` 입력 시 무조건 즉시 성공
- 저장된 계정 없으면 자동 신규 생성

### 3단계 건강 온보딩
- **Step 1**: 성별(남/여) + 나이 + 질병(당뇨/고혈압/고지혈증/관절염/알레르기/없음) + 기타직접입력
- **Step 2**: 피로도 슬라이더(1~100) + 스트레스 슬라이더(1~100) — `--val` CSS 변수로 실시간 그라디언트
- **Step 3**: 8대 테마 중 최대 3개 복수 선택

### 로그인 후 대시보드 (마이페이지 전환)
- 닉네임 환영 문구 / 성별·나이·질병 바이오 칩
- 피로도·스트레스 게이지 바 (게이지 %·색상 자동 반영)
- 핵심 테마 뱃지(최대 3개) / 500 COIN 잔액
- `[내 건강 상태 수정하기]` → 3단계 온보딩 재오픈 → 저장 즉시 대시보드 반영

### 파일 추가
- `css/auth-system.css` — 모달/온보딩/대시보드 전체 스타일 (글래스모피즘)
- `js/auth-system.js` — 인증 로직 전체

---

## 스크립트 로드 순서

```html
Leaflet CSS/JS → style.css → app-ui.css → bookmark.css → wellness-search.css → auth-system.css
→ main.js → travelData.js → overseas-data.js → overseas-data-patch.js
→ app-ui.js → bookmark.js → wellness-search.js → auth-system.js
```

---

## 데이터 구조 (wellnessDatabase)

```javascript
wellnessDatabase = {
  [themeKey]: {
    keywords: string[],       // 감지 키워드 목록
    themeTitle: string,       // 결과 페이지 타이틀
    themeColor: string,       // 테마 포인트 컬러 (hex)
    themeBg: string,          // 배경 rgba
    themeBorder: string,      // 테두리 rgba
    themeIcon: string,        // 이모지
    themeTag: string,         // 태그 레이블
    description: string,      // 투어 설명
    places: [                 // 4개 장소
      {
        type: 'restaurant' | 'activity' | 'accommodation',
        emoji, name, location, desc,
        badges: string[],     // 영양성분/인증 뱃지 (글래스모피즘)
        badgeColor: string,   // 뱃지 포인트 컬러
        rating: number,       // 4.7 ~ 4.9
        reviewCount: number,
        price: string,
        coin: 500,            // 방문 시 적립 웰니스 코인
      }
    ]
  }
}
```

---

## 다음 개발 권장 사항

1. **지도 연동** — 각 장소 카드에 Leaflet 지도 마커 연결
2. **북마크 연동** — 웰니스 검색 결과 카드에도 하트(찜하기) 버튼 추가
3. **코인 잔액 실시간 적립** — 예약 완료 시 `tp_user.coin += 500` + 대시보드 즉시 갱신
4. **소셜 로그인** — 카카오/Google/Apple OAuth 연동 (현재 준비 중 안내만 표시)
5. **필터 정렬** — 결과 카드를 타입별(식당/액티비티/숙소)로 필터링
6. **공유 기능** — 웰니스 투어 플랜 카카오링크/URL 공유
