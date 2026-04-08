# 캠페인 대시보드

광고 캠페인 데이터를 조회·분석·관리하는 대시보드 과제입니다.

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

목 API 서버로 사용했습니다. `src/data/db.json`을 REST API로 즉시 서빙합니다. v1에서 `--watch`/`--delay` 플래그가 제거됐으므로 없이 실행합니다.

---

## 폴더 구조 및 아키텍처

FSD(Feature-Sliced Design) 아키텍처를 적용했습니다. 코드를 레이어(층)로 나누고, 각 레이어는 자신보다 아래 레이어만 참조할 수 있습니다.

```
src/
├── app/                        # Next.js App Router (라우팅, 레이아웃)
│   ├── (dashboard)/
│   │   ├── _components/        # 페이지 전용 컴포넌트
│   │   │   └── GlobalFilter/   # 날짜·상태·플랫폼 필터 UI
│   │   ├── layout.tsx          # 헤더, safe-area
│   │   └── page.tsx            # 대시보드 진입점
│   ├── globals.css
│   ├── layout.tsx              # 루트 레이아웃 (React Query Provider)
│   └── providers.tsx
│
├── entities/                   # 핵심 도메인 모델
│   └── campaign/
│       └── model/
│           ├── types.ts        # RawCampaign / Campaign / DailyStat 타입
│           └── normalize.ts    # 더티 데이터 → 정규화 (플랫폼명, 예산, 상태, 날짜)
│
├── features/                   # 독립적인 기능 단위
│   ├── campaign-table/         # 캠페인 목록 테이블 (정렬, 핀, 검색, CSV 내보내기)
│   ├── campaign-register/      # 캠페인 등록 모달
│   ├── daily-trend-chart/      # 일별 추이 라인 차트
│   ├── platform-donut-chart/   # 플랫폼별 도넛 차트
│   └── campaign-ranking-chart/ # 캠페인 랭킹 바 차트
│
├── shared/                     # 여러 레이어에서 공통으로 사용
│   ├── api/                    # axios 클라이언트, 엔드포인트별 fetcher
│   ├── hooks/                  # 공통 훅 (useCampaigns, useFilteredData, useKPISummary, useFilterSync)
│   ├── lib/                    # 순수 유틸 (format, date, metrics, exportCsv)
│   ├── store/                  # Zustand 스토어 (filterStore, campaignStore)
│   └── ui/                     # 공통 UI 프리미티브 (EmptyState, LoadingSpinner, MetricToggle)
│
└── components/
    └── ui/                     # shadcn/ui 기반 범용 컴포넌트 (Button, Badge, Calendar 등)
```

### 레이어 의존 방향

```
app → features → shared → entities
```

- `features`는 `shared`의 훅·스토어·유틸을 사용하고 `entities`의 타입을 참조합니다.
- `shared`는 `entities`의 타입만 참조하며, 특정 feature에 의존하지 않습니다.
- `entities`는 외부 의존 없이 타입과 정규화 로직만 담습니다.

### 더티 데이터 정규화 분리

`db.json`에 `"네이버"`, `"facebook"`, `"2000000원"`, `"stopped"` 같은 불일치 데이터가 있습니다. 이를 `entities/campaign/model/normalize.ts` 한 곳에서만 처리하고, 나머지 코드는 정규화된 타입(`Campaign`, `DailyStat`)만 사용합니다. 원본 타입(`RawCampaign`)과 정규화 타입(`Campaign`)을 분리해 경계를 명확히 했습니다.

---

## 컴포넌트 설계

### 관심사 분리: model / ui

각 feature는 `model/` (데이터·로직 훅)과 `ui/` (렌더링 컴포넌트)로 나뉩니다.

```
features/campaign-table/
├── model/
│   └── useCampaignTable.ts   # 정렬, 검색, 핀 상태, CSV 내보내기 로직
└── ui/
    └── CampaignTable.tsx     # 테이블 렌더링만 담당
```

`CampaignTable.tsx`는 `useCampaignTable`이 반환하는 값을 받아 렌더링합니다. 로직이 UI에 섞이지 않으므로 각각 독립적으로 수정할 수 있습니다.
