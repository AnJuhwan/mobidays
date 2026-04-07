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

const RANK_COLORS = ['#f59e0b', '#94a3b8', '#cd7c3e']

function formatMetricValue(value: number, metric: RankingMetric): string {
  if (metric === 'CPC') return formatNumber(Math.round(value)) + '원'
  return formatPercent(value)
}

export function CampaignRankingChart() {
  const { chartData, activeMetric, setActiveMetric, metricLabels, isLoading } =
    useCampaignRankingData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">캠페인 랭킹 Top3</h2>
        <div className="flex gap-1">
          {(Object.keys(metricLabels) as RankingMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => setActiveMetric(metric)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                activeMetric === metric
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {metricLabels[metric]}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">로딩 중...</div>
      ) : chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
          데이터가 없습니다
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(Math.round(v))} />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fontSize: 11 }}
                tickFormatter={(v: string) => (v.length > 12 ? v.slice(0, 12) + '…' : v)}
              />
              <Tooltip
                formatter={(value) => [formatMetricValue(Number(value), activeMetric), activeMetric]}
              />
              <Bar dataKey="value" name={activeMetric} radius={[0, 4, 4, 0]}>
                {chartData.map((_, idx) => (
                  <Cell key={idx} fill={RANK_COLORS[idx] ?? '#6b7280'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1.5">
            {chartData.map(({ id, name, platform, value }, idx) => (
              <div key={id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: RANK_COLORS[idx] }}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-gray-700 truncate max-w-[150px]">{name}</span>
                  <span className="text-xs text-gray-400">{platform}</span>
                </div>
                <span className="font-medium text-gray-900">{formatMetricValue(value, activeMetric)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
