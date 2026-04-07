# AI 활용 내역 (AI_USAGE.md)

## 1. 사용한 AI 도구와 사용 이유

| 도구 | 용도 |
|---|---|
| **Claude Code (claude-sonnet-4-6)** | 아키텍처 설계, 전체 구현, 타입 오류 수정, 문서화 |

Claude Code를 선택한 이유:
- 프로젝트 전체 구조를 파악한 상태에서 맥락 있는 코드를 생성할 수 있음
- 파일 읽기·쓰기·수정을 직접 수행하여 반복적인 복붙 없이 즉시 적용 가능
- 빌드 오류를 스스로 감지하고 수정하는 루프를 자동화할 수 있음

---

## 2. 프롬프트, 의사결정 과정, 참고한 컨텍스트 파일

### 2-1. 초기 구조 파악 프롬프트

```
이 프로젝트에서는 아래 규칙을 기준으로 작업해줘.
- package.json에 있는 라이브러리만 사용해...
- 서버 상태 관리는 React Query를 사용해...
- 아키텍처는 FSD를 기본으로...
```

AI가 먼저 수행한 것:
- `package.json`, `db.json`, `AI_USAGE.md`, `pull_request_template.md`, `page.tsx`, `layout.tsx` 순으로 읽어 기존 코드 맥락 파악
- db.json의 실제 데이터 통계 (캠페인 수, status 종류, platform 종류) 확인
- **React Query 미설치** 사실을 사용자에게 먼저 알리고 승인 후 설치

### 2-2. 아키텍처 의사결정

요구사항 분석 후 아래 기준으로 FSD 레이어를 결정:

| 레이어 | 결정 이유 |
|---|---|
| `entities/campaign` | Campaign·DailyStat 타입과 정규화 로직은 도메인 모델로 분리 |
| `features/` | 기능 단위(차트·테이블·모달)로 독립성 확보, UI와 hook 분리 |
| `shared/api` | axios 클라이언트와 API 함수를 분리하여 엔드포인트 한 곳 관리 |
| `shared/store` | 글로벌 필터는 여러 feature에서 공유하므로 Zustand로 shared에 배치 |
| `app/(dashboard)/_components` | 이 route에서만 쓰는 GlobalFilter는 `_components`에 배치 |

### 2-3. 참고한 컨텍스트 파일

- `src/data/db.json` — 실제 데이터 구조·더티 데이터 패턴 파악
- `package.json` — 사용 가능한 라이브러리 확인
- `.github/pull_request_template.md` — PR 양식 파악
- `next.config.ts`, `components.json` — shadcn 설정, Next.js 버전 확인

---

## 3. AI 결과물을 직접 수정한 사례와 수정 이유

### 3-1. Recharts Tooltip formatter 타입 오류 수정

**파일**: `src/features/daily-trend-chart/ui/DailyTrendChart.tsx`

```tsx
// AI 생성 (오류)
<Tooltip formatter={(value: number) => formatNumber(value)} />

// 수정 후
<Tooltip formatter={(value) => formatNumber(Number(value))} />
```

**수정 이유**: Recharts의 `Tooltip` `formatter` prop은 `value: ValueType | undefined`를 인자로 받는데,
AI가 `number`로 좁혀 선언하여 `undefined` 케이스에서 타입 불일치 발생. `Number()` 변환으로 안전하게 처리.

---

### 3-2. CampaignRankingChart Tooltip formatter 수정

**파일**: `src/features/campaign-ranking-chart/ui/CampaignRankingChart.tsx`

```tsx
// AI 생성 (오류)
formatter={(value: number) => [formatMetricValue(value, activeMetric), activeMetric]}

// 수정 후
formatter={(value) => [formatMetricValue(Number(value), activeMetric), activeMetric]}
```

**수정 이유**: 동일한 Recharts 타입 이슈. `value`는 `ValueType | undefined`이므로 명시적 캐스팅 필요.

---

### 3-3. PlatformDonutChart renderActiveShape 및 onClick 타입 수정

**파일**: `src/features/platform-donut-chart/ui/PlatformDonutChart.tsx`

```tsx
// AI 생성 (오류 1 - any 사용)
const renderActiveShape = (props: any) => { ... }
const CustomTooltip = ({ active, payload }: any) => { ... }

// 수정 후 - Recharts SectorProps 및 명시적 인터페이스 사용
import type { SectorProps } from 'recharts'
interface TooltipPayload { payload: { platform: string; value: number; percent: number } }
interface TooltipProps { active?: boolean; payload?: TooltipPayload[] }

const renderActiveShape = (props: SectorProps) => { ... }
const CustomTooltip = ({ active, payload }: TooltipProps) => { ... }
```

```tsx
// AI 생성 (오류 2 - PieSectorDataItem와 타입 불일치)
onClick={(data: { platform: string }) => handlePieClick(...)}

// 수정 후 - unknown을 경유한 안전한 캐스팅
onClick={(data) => handlePieClick((data as unknown as { platform: string }).platform as Platform)}
```

**수정 이유**: ESLint `@typescript-eslint/no-explicit-any` 규칙과 Recharts 내부 타입(`PieSectorDataItem`)이 충돌. Recharts의 `Pie.onClick`은 `PieSectorDataItem`을 첫 인자로 받으나 실제 런타임에는 data 항목의 모든 필드가 포함됨. `unknown` 경유 캐스팅으로 타입 안전성 유지.

---

## 4. AI 활용 역량을 보여줄 수 있는 추가 내용

### 4-1. 단계적 컨텍스트 구성

AI에게 무조건 "구현해줘"가 아니라, 먼저 구조 파악 → 규칙 전달 → 미설치 라이브러리 확인 순서로 진행했습니다. 이렇게 하면 AI가 기존 코드 스타일과 충돌하는 코드를 생성하는 것을 방지할 수 있습니다.

### 4-2. 더티 데이터 처리 전략을 AI와 함께 설계

db.json에 있는 비정상 데이터(플랫폼명 대소문자 혼재, budget 문자열, null 날짜 등)를 AI에게 명시적으로 알리고, `entities/campaign/model/normalize.ts`에 정규화 레이어를 두는 방식으로 합의했습니다. 덕분에 UI 코드 어디서도 더티 데이터를 직접 다루지 않습니다.

### 4-3. 빌드 루프를 통한 오류 수정

AI가 코드를 생성한 뒤 `npm run build`를 직접 실행하고, TypeScript·ESLint 오류를 감지하여 반복 수정했습니다. `any` 대신 Recharts의 실제 타입(`SectorProps`)을 임포트하거나 명시적 인터페이스를 정의하는 방식으로 타입 안전성을 끌어올렸습니다.

### 4-4. 요구사항과 구현 사이의 판단

스펙에서 "집행 금액을 직접 입력"하라고 명시되어 있으나, Campaign 스키마에는 총 집행금액 필드가 없고 일별 집계에서 도출됩니다. AI는 이 부분을 테이블에서 `daily_stats` 합산 기반으로 표시하고 신규 캠페인은 `-`로 표시하는 방향을 스펙에 맞게 판단했습니다. 이처럼 스펙의 모호한 지점에서 명확한 근거를 가진 판단을 확인하고 승인하는 방식으로 협업했습니다.
