import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { num } from '../data/metrics'
import recharts from 'virtual:betterbroker-recharts'
import { EmptyState, Panel, SectionHeader } from './ui'

export interface Series { label: string; color: string; dashed?: boolean; fill?: boolean }
export interface Point { label: string; values: (number | null)[] }
const fallbackSize = 680

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(fallbackSize)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const resize = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.floor(entry.contentRect.width))))
    resize.observe(node)
    return () => resize.disconnect()
  }, [])
  return { ref, width }
}

function curve(points: [number, number][]) {
  return points.map(([x, y], i) => {
    if (i === 0) return 'M ' + x + ' ' + y
    const [prevX, prevY] = points[i - 1]
    const center = (prevX + x) / 2
    return 'C ' + center + ' ' + prevY + ' ' + center + ' ' + y + ' ' + x + ' ' + y
  }).join(' ')
}

function RechartsTrend({ points, series, height, width, format, title, fill, axis, skip }: {
  points: Point[]; series: (Series & { index: number })[]; height: number; width: number; format: (value: number) => string
  title: string; fill: boolean; axis: { step: number; max: number; left: number }; skip: number
}) {
  const id = useId()
  if (!recharts) return null
  const { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } = recharts
  const rows = points.map(point => Object.fromEntries([['label', point.label], ...series.map(line => ['series' + line.index, point.values[line.index] ?? null])]))
  return <div role="group" aria-label={title}>
    <ComposedChart data={rows} width={width} height={height} margin={{ top: 12, right: 13, left: 0, bottom: 1 }} accessibilityLayer>
      <defs>{series.map(line => <linearGradient key={line.label} id={id + line.index} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={line.color} stopOpacity={.15} /><stop offset="100%" stopColor={line.color} stopOpacity={.008} /></linearGradient>)}</defs>
      <CartesianGrid stroke="#e9edf2" strokeDasharray="3 4" vertical={false} />
      <XAxis dataKey="label" interval={skip - 1} tickLine={false} axisLine={false} tickMargin={8} padding={{ left: 4, right: 4 }} />
      <YAxis width={axis.left} domain={[0, axis.max]} ticks={[0, axis.step, axis.step * 2, axis.step * 3, axis.max]} tickFormatter={format} tickLine={false} axisLine={false} tickMargin={8} />
      <Tooltip formatter={format} cursor={{ stroke: '#9da6b6', strokeDasharray: '4 4' }} contentStyle={{ fontSize: 11, borderRadius: 7, borderColor: '#dfe3ea' }} />
      {series.map(line => {
        const props = { name: line.label, dataKey: 'series' + line.index, type: 'monotone', stroke: line.color, strokeWidth: line.index === 0 ? 2.7 : 2.15, strokeDasharray: line.dashed ? '5 5' : undefined, dot: points.length === 1, activeDot: { r: 4 }, isAnimationActive: false }
        return (fill && line.index === 0 || line.fill)
          ? <Area key={line.label} {...props} fill={'url(#' + id + line.index + ')'} />
          : <Line key={line.label} {...props} />
      })}
    </ComposedChart>
  </div>
}

export function TrendChart({ points, series, height = 246, format = num, title, legend = true, fill = false }: {
  points: Point[]; series: Series[]; height?: number; format?: (value: number) => string; title: string; legend?: boolean; fill?: boolean
}) {
  const { ref, width } = useWidth()
  const id = useId()
  const [focus, setFocus] = useState<number | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const amount = points.length
  const active = focus !== null && focus < amount ? focus : null
  const visible = series.map((line, index) => ({ ...line, index })).filter(line => !hidden.includes(line.label))
  const values = points.flatMap(point => visible.map(line => point.values[line.index]).filter((value): value is number => value !== null && value !== undefined))
  const peak = Math.max(0, ...values)
  const stepMagnitude = 10 ** Math.floor(Math.log10(Math.max(1, peak / 4)))
  const step = Math.max(1, ([1, 2, 2.5, 5, 10].find(value => value * stepMagnitude >= peak / 4) ?? 10) * stepMagnitude)
  const max = 4 * step
  const frame = { left: Math.max(32, format(max).length * 7 + 8), right: width - 15, top: 12, bottom: height - 29 }
  const x = (i: number) => amount < 2 ? (frame.left + frame.right) / 2 : frame.left + i * (frame.right - frame.left) / (amount - 1)
  const y = (n: number) => frame.bottom - (frame.bottom - frame.top) * n / max
  const skip = Math.max(1, Math.ceil(amount / (width > 590 ? 10 : width > 380 ? 6 : 4)))
  return <div>
    <div ref={ref} className="chart-area">
      {values.length && amount ? recharts ? <RechartsTrend points={points} series={visible} width={width} height={height} title={title} format={format} fill={fill} axis={{ step, max, left: frame.left }} skip={skip} /> : <svg width={width} height={height} aria-label={title} role="group">
        <defs>{visible.map(line => <linearGradient key={line.label} id={id + line.index} x1="0%" x2="0%" y1="0%" y2="100%"><stop offset="0%" stopColor={line.color} stopOpacity=".15" /><stop offset="100%" stopColor={line.color} stopOpacity=".008" /></linearGradient>)}</defs>
        {[0, 1, 2, 3, 4].map(index => <g key={index}><line x1={frame.left} x2={frame.right} y1={y(step * index)} y2={y(step * index)} className="grid-line" /><text x={frame.left - 10} y={y(step * index) + 4} textAnchor="end">{format(step * index)}</text></g>)}
        {points.map((point, index) => (index % skip === 0 || index === amount - 1 && (index - 1) % skip !== 0) && <text key={index} x={x(index)} y={height - 8} textAnchor={index === 0 ? 'start' : index === amount - 1 ? 'end' : 'middle'}>{point.label}</text>)}
        {visible.map(line => {
          const sections: [number, number][][] = [[]]
          points.forEach((point, i) => {
            const value = point.values[line.index]
            if (value == null) { if (sections.at(-1)?.length) sections.push([]); return }
            sections.at(-1)?.push([x(i), y(value)])
          })
          return <g key={line.label}>{sections.filter(section => section.length).map((section, i) => {
            const path = curve(section)
            return <g key={i}>
              {(fill && line.index === 0 || line.fill) && section.length > 1 && <path d={path + ' L ' + section.at(-1)![0] + ' ' + frame.bottom + ' L ' + section[0][0] + ' ' + frame.bottom + ' Z'} fill={'url(#' + id + line.index + ')'} />}
              {section.length > 1 ? <path d={path} fill="none" stroke={line.color} strokeWidth={line.index === 0 ? '2.7' : '2.15'} strokeLinecap="round" strokeDasharray={line.dashed ? '5 5' : undefined} /> : <circle cx={section[0][0]} cy={section[0][1]} r="4" fill={line.color} />}
            </g>
          })}</g>
        })}
        {active !== null && <g pointerEvents="none"><line x1={x(active)} x2={x(active)} y1={frame.top} y2={frame.bottom} stroke="#9da6b6" strokeDasharray="4 4" />{visible.map(line => points[active].values[line.index] == null ? null : <circle key={line.label} cx={x(active)} cy={y(points[active].values[line.index]!)} r="4.5" fill={line.color} stroke="white" strokeWidth="2" />)}</g>}
        <g onMouseLeave={() => setFocus(null)}>{points.map((point, i) => {
          const left = i === 0 ? frame.left : (x(i - 1) + x(i)) / 2
          const right = i === amount - 1 ? frame.right : (x(i) + x(i + 1)) / 2
          return <rect key={i} x={left} y={frame.top} width={right - left} height={frame.bottom - frame.top} fill="transparent" tabIndex={0} aria-label={point.label + ', ' + visible.map(line => line.label + ' ' + (point.values[line.index] == null ? 'sin datos' : format(point.values[line.index]!))).join(', ')} onFocus={() => setFocus(i)} onBlur={() => setFocus(null)} onMouseEnter={() => setFocus(i)} />
        })}</g>
      </svg> : <div style={{ minHeight: height }} className="chart-empty"><EmptyState title="Sin datos para el período" description="Selecciona otro período o cuenta." /></div>}
      {active !== null && visible.length > 0 && <div className="chart-tooltip" style={{ left: Math.max(4, Math.min(x(active) + 10, width - 172)) }}><strong>{points[active].label}</strong>{visible.map(line => <div key={line.label}><i style={{ background: line.color }} />{line.label}<b>{points[active].values[line.index] == null ? '—' : format(points[active].values[line.index]!)}</b></div>)}</div>}
    </div>
    {legend && <div className="chart-legend">{series.map(line => <button key={line.label} aria-pressed={!hidden.includes(line.label)} onClick={() => setHidden(previous => previous.includes(line.label) ? previous.filter(item => item !== line.label) : previous.length === series.length - 1 ? previous : [...previous, line.label])}><i style={{ background: line.color }} />{line.label}</button>)}</div>}
  </div>
}
export function ChartPanel({ title, description, children, actions, className }: { title: string; description?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  return <Panel className={'chart-panel ' + (className ?? '')}><SectionHeader title={title} description={description}>{actions}</SectionHeader>{children}</Panel>
}

export function DonutChart({ data, center = 'Prospectos' }: { data: { label: string; color: string; value: number }[]; center?: string }) {
  const [active, setActive] = useState<string>()
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const circumference = 2 * Math.PI * 66
  const selection = data.find(item => item.label === active)
  if (!total) return <EmptyState title="Sin datos para el período" description="Aún no hay actividad en los canales." />
  return <div className="donut-layout">
    <div className="donut"><svg width="172" height="172" viewBox="0 0 172 172" role="img" aria-label="Distribución de prospectos">
      <circle cx="86" cy="86" r="66" strokeWidth="19" stroke="#f1f2f5" fill="none" />
      {data.map((item, index) => {
        const fraction = item.value / total
        const previous = data.slice(0, index).reduce((sum, entry) => sum + entry.value, 0) / total
        return item.value > 0 && <circle key={item.label} cx="86" cy="86" r="66" stroke={item.color} strokeWidth={active === item.label ? 23 : 19} fill="none" strokeDasharray={Math.max(0, fraction * circumference - (data.filter(row => row.value).length > 1 ? 3.8 : 0)) + ' ' + circumference} strokeDashoffset={-previous * circumference} transform="rotate(-90 86 86)" onMouseEnter={() => setActive(item.label)} onMouseLeave={() => setActive(undefined)} className={active && active !== item.label ? 'dimmed' : ''} />
      })}
    </svg><div className="donut-text"><strong>{num(selection?.value ?? total)}</strong><span>{selection?.label ?? center}</span></div></div>
    <div className="donut-legend">{data.map(item => <button key={item.label} onMouseEnter={() => setActive(item.label)} onMouseLeave={() => setActive(undefined)} onFocus={() => setActive(item.label)} onBlur={() => setActive(undefined)} onClick={() => setActive(active === item.label ? undefined : item.label)}><i style={{ background: item.color }} /><span>{item.label}</span><strong>{Math.round(item.value / total * 100)}%</strong></button>)}</div>
  </div>
}
