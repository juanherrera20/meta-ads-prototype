declare module 'virtual:betterbroker-recharts' {
  import type { ComponentType } from 'react'

  type ChartPart = ComponentType<Record<string, unknown>>
  const charts: Record<'Area' | 'CartesianGrid' | 'ComposedChart' | 'Line' | 'Tooltip' | 'XAxis' | 'YAxis', ChartPart> | null
  export default charts
}
