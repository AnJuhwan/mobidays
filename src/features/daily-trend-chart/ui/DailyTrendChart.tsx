'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useDailyTrendData, type TrendMetric } from '../model/useDailyTrendData'
import { formatNumber } from '@/shared/lib/format'

const METRIC_COLORS: Record<TrendMetric, string> = {
  impressions: '#3b82f6',
  clicks: '#10b981',
}

export function DailyTrendChart() {
  const { chartData, activeMetrics, toggleMetric, metricLabels, isLoading } = useDailyTrendData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">일별 추이</h2>
        <div className="flex gap-2">
          {(Object.keys(metricLabels) as TrendMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => toggleMetric(metric)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                activeMetrics.has(metric)
                  ? 'text-white border-transparent'
                  : 'bg-white text-gray-500 border-gray-300'
              }`}
              style={
                activeMetrics.has(metric)
                  ? { backgroundColor: METRIC_COLORS[metric], borderColor: METRIC_COLORS[metric] }
                  : {}
              }
            >
              {metricLabels[metric]}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center text-gray-400 text-sm">로딩 중...</div>
      ) : chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
          해당 기간의 데이터가 없습니다
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatNumber(v)} tick={{ fontSize: 11 }} width={70} />
            <Tooltip formatter={(value) => formatNumber(Number(value))} />
            <Legend />
            {activeMetrics.has('impressions') && (
              <Line
                type="monotone"
                dataKey="impressions"
                name="노출수"
                stroke={METRIC_COLORS.impressions}
                dot={false}
                strokeWidth={2}
              />
            )}
            {activeMetrics.has('clicks') && (
              <Line
                type="monotone"
                dataKey="clicks"
                name="클릭수"
                stroke={METRIC_COLORS.clicks}
                dot={false}
                strokeWidth={2}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
