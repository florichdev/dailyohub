import { useMemo } from 'react'
import { useThemeStore } from '@/stores/useThemeStore'

interface ChartPoint {
  date: string
  count: number
}

interface AdminRegistrationChartProps {
  data: ChartPoint[]
  period: number
  total: number
  onPeriodChange: (period: number) => void
  loading?: boolean
}

function fillChartData(data: ChartPoint[], period: number): ChartPoint[] {
  const counts = new Map(data.map((d) => [d.date, d.count]))
  const filled: ChartPoint[] = []
  const end = new Date()

  for (let i = period - 1; i >= 0; i--) {
    const day = new Date(end)
    day.setDate(day.getDate() - i)
    const date = day.toISOString().split('T')[0]
    filled.push({ date, count: counts.get(date) ?? 0 })
  }

  return filled
}

function chartMax(counts: number[]): number {
  const peak = Math.max(...counts, 0)
  if (peak <= 0) return 5
  if (peak <= 5) return 5
  return Math.ceil(peak / 5) * 5
}

export default function AdminRegistrationChart({
  data,
  period,
  total,
  onPeriodChange,
  loading
}: AdminRegistrationChartProps) {
  const { theme } = useThemeStore()
  const isDark = theme === 'dark'

  const chartPoints = useMemo(() => fillChartData(data, period), [data, period])
  const yMax = chartMax(chartPoints.map((d) => d.count))
  const yTicks = [0, Math.ceil(yMax / 2), yMax]

  const chartHeight = 180
  const chartWidth = Math.max(chartPoints.length * 14, 320)
  const padding = { top: 12, right: 8, bottom: 32, left: 36 }
  const plotWidth = chartWidth - padding.left - padding.right
  const plotHeight = chartHeight - padding.top - padding.bottom
  const barGap = period <= 7 ? 6 : period <= 30 ? 2 : 1
  const barWidth = Math.max((plotWidth - barGap * (chartPoints.length - 1)) / chartPoints.length, 3)
  const labelStep = period <= 7 ? 1 : period <= 30 ? 5 : 10

  const barHeight = (count: number) =>
    count === 0 ? 0 : Math.max((count / yMax) * plotHeight, 4)

  return (
    <div className={`rounded-lg shadow p-6 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Регистрации
          </h2>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {total} новых за {period} дней
          </p>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => onPeriodChange(days)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                period === days
                  ? 'bg-blue-600 text-white'
                  : isDark
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {days}д
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-52">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : chartPoints.length === 0 ? (
        <p className={`text-center py-12 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Нет регистраций за выбранный период
        </p>
      ) : (
        <div className="overflow-x-auto">
          <svg
            width={chartWidth}
            height={chartHeight}
            className="min-w-full"
            role="img"
            aria-label="График регистраций по дням"
          >
            {yTicks.map((tick) => {
              const y = padding.top + plotHeight - (tick / yMax) * plotHeight
              return (
                <g key={tick}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={padding.left + plotWidth}
                    y2={y}
                    stroke={isDark ? '#374151' : '#e5e7eb'}
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                  />
                  <text
                    x={padding.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className={`text-[10px] ${isDark ? 'fill-gray-400' : 'fill-gray-500'}`}
                  >
                    {tick}
                  </text>
                </g>
              )
            })}

            {chartPoints.map((point, index) => {
              const x = padding.left + index * (barWidth + barGap)
              const height = barHeight(point.count)
              const y = padding.top + plotHeight - height
              const showLabel = index % labelStep === 0 || index === chartPoints.length - 1

              return (
                <g key={point.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    rx={2}
                    className="fill-blue-500 hover:fill-blue-400 transition-colors"
                  >
                    <title>{`${point.date}: ${point.count}`}</title>
                  </rect>
                  {point.count > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 4}
                      textAnchor="middle"
                      className={`text-[9px] ${isDark ? 'fill-gray-300' : 'fill-gray-600'}`}
                    >
                      {point.count}
                    </text>
                  )}
                  {showLabel && (
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className={`text-[9px] ${isDark ? 'fill-gray-500' : 'fill-gray-400'}`}
                    >
                      {point.date.slice(5)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </div>
  )
}
