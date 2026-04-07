'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { useCampaignRankingData, type RankingMetric } from '../model/useCampaignRankingData'
import { formatNumber, formatPercent } from '@/shared/lib/format'
import { Button } from '@/components/ui/button'
import { exportToCsv } from '@/shared/lib/exportCsv'

const RANK_COLORS = ['#f59e0b', '#94a3b8', '#cd7c3e']
const RANK_LABELS = ['1위', '2위', '3위']

function formatMetricValue(value: number, metric: RankingMetric): string {
  if (metric === 'CPC') return formatNumber(Math.round(value)) + '원'
  return formatPercent(value)
}

export function CampaignRankingChart() {
  const { chartData, activeMetric, setActiveMetric, metricLabels, isLoading } =
    useCampaignRankingData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">캠페인 랭킹 Top 3</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {activeMetric === 'CPC' ? '낮을수록' : '높을수록'} 상위 랭킹
          </p>
        </div>
        <div className="flex items-center gap-1">
          {(Object.keys(metricLabels) as RankingMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => setActiveMetric(metric)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                activeMetric === metric
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {metricLabels[metric]}
            </button>
          ))}
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() =>
              exportToCsv('캠페인_랭킹', [
                { header: '캠페인명', accessor: (r: { id: string; name: string; platform: string; value: number }) => r.name },
                { header: '매체', accessor: (r) => r.platform },
                { header: activeMetric, accessor: (r) => r.value },
              ], chartData)
            }
            title="CSV 다운로드"
            className="text-muted-foreground hover:text-foreground"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center min-h-70">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex-1 flex items-center justify-center min-h-70 text-sm text-gray-400">
          데이터가 없습니다
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatNumber(Math.round(v))}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: string) => (v.length > 11 ? v.slice(0, 11) + '…' : v)}
              />
              <Tooltip
                formatter={(value) => [
                  formatMetricValue(Number(value), activeMetric),
                  activeMetric,
                ]}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Bar dataKey="value" name={activeMetric} radius={[0, 6, 6, 0]} barSize={28}>
                {chartData.map((_, idx) => (
                  <Cell key={idx} fill={RANK_COLORS[idx] ?? '#6b7280'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* 순위 리스트 */}
          <div className="space-y-2">
            {chartData.map(({ id, name, platform, value }, idx) => (
              <div
                key={id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gray-50"
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ backgroundColor: RANK_COLORS[idx] }}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{name}</p>
                  <p className="text-xs text-gray-400">{platform} · {RANK_LABELS[idx]}</p>
                </div>
                <span
                  className="text-sm font-bold shrink-0"
                  style={{ color: RANK_COLORS[idx] }}
                >
                  {formatMetricValue(value, activeMetric)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
