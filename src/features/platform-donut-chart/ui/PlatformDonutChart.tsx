'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts'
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
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-800 mb-1">{platform}</p>
      <p className="text-gray-600">{formatNumber(value)}</p>
      <p className="text-gray-400 text-xs">{formatPercent(percent)}</p>
    </div>
  )
}

const METRIC_LABELS: Record<DonutMetric, string> = {
  cost: '비용',
  impressions: '노출수',
  clicks: '클릭수',
  conversions: '전환수',
}

export function PlatformDonutChart() {
  const { chartData, activeMetric, setActiveMetric, handlePieClick, isLoading } =
    usePlatformDonutData()

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">플랫폼별 성과</h2>
          <p className="text-xs text-gray-400 mt-0.5">클릭 시 글로벌 필터에 반영됩니다</p>
        </div>
        <div className="flex gap-1">
          {(Object.keys(METRIC_LABELS) as DonutMetric[]).map((metric) => (
            <button
              key={metric}
              onClick={() => setActiveMetric(metric)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                activeMetric === metric
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {METRIC_LABELS[metric]}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center min-h-70">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex-1 flex items-center justify-center min-h-70 text-sm text-gray-400">
          데이터가 없습니다
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                dataKey="value"
                activeShape={renderActiveShape}
                onClick={(data) =>
                  handlePieClick((data as unknown as { platform: string }).platform as Platform)
                }
                style={{ cursor: 'pointer' }}
              >
                {chartData.map(({ platform, color, isActive }) => (
                  <Cell
                    key={platform}
                    fill={color}
                    opacity={isActive ? 1 : 0.45}
                    stroke={isActive ? '#fff' : 'none'}
                    strokeWidth={isActive ? 2 : 0}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* 플랫폼별 수치 리스트 */}
          <div className="space-y-2.5">
            {chartData.map(({ platform, value, percent, color, isActive }) => (
              <button
                key={platform}
                onClick={() => handlePieClick(platform as Platform)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  isActive ? 'bg-gray-50 ring-1 ring-gray-200' : 'hover:bg-gray-50'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="flex-1 text-sm font-medium text-gray-700">{platform}</span>
                <span className="text-sm text-gray-900 font-semibold tabular-nums">
                  {formatNumber(value)}
                </span>
                <span
                  className="text-xs font-medium w-14 text-right tabular-nums"
                  style={{ color }}
                >
                  {formatPercent(percent)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
