# 캠페인 대시보드

광고 캠페인 데이터를 조회·분석·관리하는 대시보드 과제입니다.

---

## 주요 기능

### 글로벌 필터

- **날짜 범위**: 시작일·종료일을 캘린더 팝오버로 선택. 기본값은 당월 전체
- **광고 상태**: 진행중 / 일시중지 / 종료 다중 선택
- **광고 매체**: Google / Meta / Naver 다중 선택
- 필터 상태는 URL query params와 양방향 동기화되어 링크 공유 및 새로고침 후에도 유지됩니다

### KPI 요약 카드

총 집행금액 / 총 노출수 / 총 클릭수 / 평균 ROAS를 필터 조건 기준으로 집계해 카드 형태로 표시합니다.

### 일별 추이 차트

필터 기간 내 날짜별 노출수·클릭수를 라인 차트로 시각화합니다. 상단 토글 버튼으로 표시할 지표를 선택할 수 있으며, CSV로 내보낼 수 있습니다.

### 플랫폼별 성과 도넛 차트

Google / Meta / Naver 별로 비용·노출수·클릭수·전환수를 도넛 차트로 표시합니다. 차트 또는 범례 항목을 클릭하면 해당 플랫폼이 글로벌 필터에 즉시 반영됩니다.

### 캠페인 랭킹 차트

ROAS·CTR·CPC 기준 Top 3 캠페인을 가로 바 차트로 표시합니다. 지표 선택에 따라 정렬 방향이 자동 전환됩니다 (ROAS/CTR은 높을수록, CPC는 낮을수록 상위).

### 캠페인 테이블

| 기능 | 설명 |
|---|---|
| 검색 | 캠페인명 초성/완성형 혼합 한글 검색 |
| 정렬 | 집행기간·집행금액·CTR·CPC·ROAS 컬럼 클릭 정렬 (내림차순 → 오름차순 → 해제) |
| 열 고정 | 컬럼 헤더의 핀 아이콘으로 개별 열을 좌측 sticky 고정 |
| 페이지네이션 | 10 / 30 / 50 / 100개 단위 페이지 크기 선택 |
| 일괄 상태변경 | 체크박스로 여러 캠페인 선택 후 상태 일괄 변경 |
| CSV 내보내기 | 선택된 행만, 또는 전체 행을 CSV로 다운로드 |

### 캠페인 등록 모달

캠페인명·광고 매체·예산·집행금액·시작일·종료일을 입력해 캠페인을 등록합니다. 각 필드에 유효성 검사가 적용되며, 등록된 캠페인은 새로고침 전까지 테이블과 KPI에 즉시 반영됩니다.

---

## 실행 방법

### 요구 사항

- Node.js 20 이상
- npm 10 이상

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (Next.js + json-server 동시 구동)
npm run dev
```

- **프론트엔드**: http://localhost:3000
- **Mock API**: http://localhost:3001

`npm run dev`는 `concurrently`로 두 프로세스를 함께 실행합니다. Next.js는 Turbopack 모드로, json-server는 `src/data/db.json`을 REST API로 서빙합니다.

### 빌드

```bash
npm run build
npm start
```

---

## 기술 스택 선택 근거

### Next.js 15 (App Router) + React 19

App Router의 서버/클라이언트 컴포넌트 분리 모델을 활용해 레이아웃과 데이터 의존적인 UI를 명확히 나눴습니다. React 19의 `react-compiler`를 활성화해 `useMemo`/`useCallback`을 수동으로 관리하지 않아도 되도록 했습니다.

### TypeScript

`RawCampaign` → `Campaign` 정규화 레이어에서 더티 데이터 처리 경계를 타입으로 강제합니다. 런타임 에러보다 컴파일 시점에 잡을 수 있는 오류가 많아지고, API 응답 구조 변경 시 영향 범위가 즉시 드러납니다.

### TanStack React Query v5

서버 데이터(캠페인 목록, 일별 통계)는 React Query로 페칭합니다. `staleTime: 0`으로 설정해 항상 최신 서버 상태를 유지하고, 캐시·로딩·에러 상태 관리를 별도 코드 없이 처리합니다.

**선택 이유**: 서버상태와 클라이언트 상태를 분리하기 위해서 사용하였습니다. `isLoading`/`isError` 상태를 직접 관리하는 코드가 없어집니다.

### Zustand v5

**필터 상태**(`filterStore`)와 **인메모리 캠페인 추가/상태변경**(`campaignStore`) 두 가지 클라이언트 상태를 Zustand로 관리합니다.

**선택 이유**: Context API 대비 리렌더링 범위를 구독 단위로 제한할 수 있고, boilerplate가 없어 스토어 정의가 간결합니다. Redux는 이 규모에서 오버스펙이라 판단했습니다.

**트레이드오프**: Zustand 상태는 페이지 새로고침 시 초기화됩니다. 캠페인 등록/상태변경을 인메모리로 처리한다는 요구사항에 맞게 의도적으로 영속화를 생략했습니다.

### Recharts v3

일별 추이(라인 차트), 플랫폼 도넛 차트, 캠페인 랭킹(바 차트)에 사용했습니다.

**선택 이유**: React 친화적인 선언형 API, 커스텀 tooltip·legend가 사용하기 쉽습니다.

### Tailwind CSS v4

유틸리티 클래스 방식으로 반응형 레이아웃(`sm:` 접두사)과 컴포넌트별 스타일을 한 파일에서 관리합니다.

**트레이드오프**: sticky 컬럼의 z-index 계층처럼 복잡한 레이아웃 로직은 inline style을 병행했습니다. Tailwind의 정적 클래스 생성 방식이 동적 z-index 값에 맞지 않는 경우가 있기 때문입니다.

### react-day-picker v9

DatePicker 컴포넌트에 사용했습니다. `captionLayout="dropdown"` 옵션으로 연/월 드롭다운을 내장 기능으로 처리했고, `startMonth`/`endMonth`로 범위를 제한했습니다.

**선택 이유**: 날짜 범위 선택, 한국어 locale, 드롭다운 내비게이션이 라이브러리 기본 기능으로 지원돼 커스텀 컴포넌트 없이 구현 가능합니다.

### json-server v1

목 API 서버로 사용했습니다. `src/data/db.json`을 REST API로 즉시 서빙합니다.

---

## 폴더 구조 및 아키텍처

### 설계 원칙

**"어디서 쓰는가"** 를 기준으로 코드를 배치합니다.

- **dashboard 전용 코드**는 `app/(dashboard)/` 하위의 `_api/`, `_components/`, `_hooks/`, `_store/`에 모아둡니다. Next.js의 `_` 접두사 컨벤션에 따라 라우팅에서 제외되며, 대시보드 관련 코드를 한 곳에서 탐색할 수 있습니다.
- **어디서든 쓸 수 있는 코드**는 `shared/`에 둡니다. 특정 페이지나 도메인에 의존하지 않는 순수 유틸, 범용 UI 컴포넌트, 범용 훅만 포함합니다.

```
src/
├── app/
│   ├── (dashboard)/
│   │   ├── _api/                       # API 클라이언트 및 fetcher
│   │   │   ├── client.ts               # axios 인스턴스
│   │   │   ├── campaigns.ts            # 캠페인 CRUD fetcher
│   │   │   └── dailyStats.ts           # 일별 통계 fetcher
│   │   │
│   │   ├── _components/                # 대시보드 전용 컴포넌트
│   │   │   ├── GlobalFilter/           # 날짜·상태·플랫폼 필터 UI
│   │   │   ├── KPISummaryCards.tsx     # KPI 요약 카드
│   │   │   ├── CampaignTable/          # 캠페인 목록 테이블 + useCampaignTable.ts
│   │   │   ├── CampaignRegisterModal/  # 캠페인 등록 모달 + useCampaignRegister.ts
│   │   │   ├── DailyTrendChart/        # 일별 추이 라인 차트 + useDailyTrendData.ts
│   │   │   ├── PlatformDonutChart/     # 플랫폼별 도넛 차트 + usePlatformDonutData.ts
│   │   │   └── CampaignRankingChart/   # 캠페인 랭킹 바 차트 + useCampaignRankingData.ts
│   │   │
│   │   ├── _hooks/                     # 대시보드 전용 훅
│   │   │   ├── useCampaigns.ts         # React Query 데이터 페칭
│   │   │   ├── useFilteredData.ts      # 필터 적용된 캠페인/통계 반환
│   │   │   ├── useFilterSync.ts        # URL query params ↔ filterStore 동기화
│   │   │   └── useKPISummary.ts        # KPI 집계 (총 비용, 노출수, 클릭수, ROAS)
│   │   │
│   │   ├── _store/                     # 대시보드 전용 Zustand 스토어
│   │   │   ├── filterStore.ts          # 날짜·상태·플랫폼 필터 상태
│   │   │   └── campaignStore.ts        # 인메모리 캠페인 추가·상태변경
│   │   │
│   │   ├── layout.tsx                  # 헤더, safe-area 래퍼
│   │   └── page.tsx                    # 대시보드 진입점
│   │
│   ├── globals.css
│   ├── layout.tsx                      # 루트 레이아웃 (React Query Provider)
│   └── providers.tsx
│
├── entities/                           # 핵심 도메인 모델
│   └── campaign/
│       └── model/
│           ├── types.ts                # RawCampaign / Campaign / DailyStat 타입
│           └── normalize.ts           # 더티 데이터 → 정규화 (플랫폼명, 예산, 상태, 날짜)
│
├── shared/                             # 어디서든 쓸 수 있는 공통 코드
│   ├── hooks/
│   │   └── useScrollLock.ts           # 모달 열릴 때 스크롤 잠금 (범용)
│   ├── lib/                           # 순수 유틸 함수
│   │   ├── utils.ts                   # cn() 클래스 병합 유틸
│   │   ├── format.ts                  # 숫자·통화·퍼센트 포맷터
│   │   ├── date.ts                    # 날짜 범위·비교 유틸
│   │   ├── metrics.ts                 # CTR·CPC·ROAS 계산
│   │   └── exportCsv.ts              # CSV 내보내기
│   └── ui/                            # 범용 UI 컴포넌트
│       ├── button.tsx                 # shadcn 기반 버튼
│       ├── badge.tsx                  # 상태 뱃지
│       ├── calendar.tsx               # 날짜 선택 캘린더
│       ├── checkbox.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── select.tsx
│       ├── EmptyState.tsx             # 데이터 없음 안내
│       ├── LoadingSpinner.tsx         # 로딩 스피너
│       └── MetricToggle.tsx           # 지표 토글 버튼
│
└── data/
    └── db.json                        # json-server 목 데이터
```

### 컴포넌트 구성 방식

각 컴포넌트 폴더는 **UI 파일과 훅을 같은 위치에** 배치합니다. 컴포넌트를 찾으면 관련 로직도 바로 옆에 있습니다.

```
_components/CampaignTable/
├── CampaignTable.tsx       # 테이블 렌더링 (UI만 담당)
└── useCampaignTable.ts     # 정렬·검색·페이지네이션·CSV 내보내기 로직
```

### 더티 데이터 정규화 분리

`db.json`에 `"네이버"`, `"facebook"`, `"2000000원"`, `"stopped"` 같은 불일치 데이터가 있습니다. 이를 `entities/campaign/model/normalize.ts` 한 곳에서만 처리하고, 나머지 코드는 정규화된 타입(`Campaign`, `DailyStat`)만 사용합니다. 원본 타입(`RawCampaign`)과 정규화 타입(`Campaign`)을 분리해 경계를 명확히 했습니다.

### 데이터 흐름

```
json-server (db.json)
  ↓ axios (_api/)
React Query (_hooks/useCampaigns)
  ↓ 필터 적용
useFilteredData  ←  filterStore / campaignStore (_store/)
  ↓
각 차트·테이블 컴포넌트 (_components/)
```
