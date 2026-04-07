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
import { Button } from '@/components/ui/button'
import { exportToCsv } from '@/shared/lib/exportCsv'

const METRIC_COLORS: Record<TrendMetric, string> = {
  impressions: '#3b82f6',
  clicks: '#10b981',
}

export function DailyTrendChart() {
  const { chartData, activeMetrics, toggleMetric, metricLabels, isLoading } = useDailyTrendData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">일별 추이</h2>
          <p className="text-xs text-gray-400 mt-0.5">필터 기간 내 일별 집계 데이터</p>
        </div>
        <div className="flex items-center gap-2">
          {(Object.keys(metricLabels) as TrendMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => toggleMetric(metric)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                activeMetrics.has(metric)
                  ? 'text-white border-transparent'
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
              }`}
              style={
                activeMetrics.has(metric)
                  ? { backgroundColor: METRIC_COLORS[metric], borderColor: METRIC_COLORS[metric] }
                  : {}
              }
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: activeMetrics.has(metric) ? 'white' : METRIC_COLORS[metric] }}
              />
              {metricLabels[metric]}
            </button>
          ))}
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() =>
              exportToCsv('일별_추이', [
                { header: '날짜', accessor: (r: { date: string; impressions: number; clicks: number }) => r.date },
                { header: '노출수', accessor: (r) => r.impressions },
                { header: '클릭수', accessor: (r) => r.clicks },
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
        <div className="h-72 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-xs">데이터 로딩 중...</span>
          </div>
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-72 flex flex-col items-center justify-center text-gray-400 gap-2">
          <svg className="w-10 h-10 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75Z" />
          </svg>
          <span className="text-sm">해당 기간의 데이터가 없습니다</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis
              tickFormatter={(v) => formatNumber(v)}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              formatter={(value) => formatNumber(Number(value))}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelStyle={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}
            />
            <Legend
              wrapperStyle={{ paddingTop: 16, fontSize: 12 }}
            />
            {activeMetrics.has('impressions') && (
              <Line
                type="monotone"
                dataKey="impressions"
                name="노출수"
                stroke={METRIC_COLORS.impressions}
                dot={false}
                strokeWidth={2}
                activeDot={{ r: 4, strokeWidth: 0 }}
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
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
