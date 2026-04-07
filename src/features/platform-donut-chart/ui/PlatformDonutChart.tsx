'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, Sector } from 'recharts'
import type { SectorProps } from 'recharts'
import { usePlatformDonutData, type DonutMetric } from '../model/usePlatformDonutData'
import { formatNumber, formatPercent } from '@/shared/lib/format'
import type { Platform } from '@/entities/campaign'

interface TooltipPayload {
  payload: { platform: string; value: number; percent: number }
}

interface TooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
}

const renderActiveShape = (props: SectorProps) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={(outerRadius ?? 0) + 6}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  )
}

const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (!active || !payload?.length) return null
  const { platform, value, percent } = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-md p-3 text-sm">
      <p className="font-semibold text-gray-800">{platform}</p>
      <p className="text-gray-600">{formatNumber(value)}</p>
      <p className="text-gray-500">{formatPercent(percent)}</p>
    </div>
  )
}

export function PlatformDonutChart() {
  const { chartData, activeMetric, setActiveMetric, metricLabels, handlePieClick, isLoading } =
    usePlatformDonutData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">플랫폼별 성과</h2>
        <div className="flex gap-1">
          {(Object.keys(metricLabels) as DonutMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => setActiveMetric(metric)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                activeMetric === metric
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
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
          데이터가 없습니다
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
                activeShape={renderActiveShape}
                onClick={(data) => handlePieClick((data as unknown as { platform: string }).platform as Platform)}
                style={{ cursor: 'pointer' }}
              >
                {chartData.map(({ platform, color, isActive }) => (
                  <Cell
                    key={platform}
                    fill={color}
                    opacity={isActive ? 1 : 0.6}
                    stroke={isActive ? color : 'none'}
                    strokeWidth={isActive ? 2 : 0}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {chartData.map(({ platform, value, percent, color }) => (
              <div key={platform} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-gray-700">{platform}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-900 font-medium">{formatNumber(value)}</span>
                  <span className="text-gray-400 text-xs w-14 text-right">{formatPercent(percent)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
