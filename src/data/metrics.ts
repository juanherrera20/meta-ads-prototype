import type { Prospect, Stat } from '../types'
import { channels, demoDay, metrics, otherChannelHistory, shiftDay } from './mock'

export const num = (value: number) => new Intl.NumberFormat('es-MX').format(value)
export const money = (value: number | null, decimals = 0) => value === null ? '—' : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
export const ratio = (value: number, denominator: number) => denominator ? value / denominator : null
export const pct = (value: number | null) => value === null ? '—' : new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 1 }).format(value)
export const dateLabel = (value?: string, long = false) => value ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', ...(long ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(value.length === 10 ? value + 'T12:00:00Z' : value)) : '—'
export const timeLabel = (value?: string) => value ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' }).format(new Date(value)) : '—'
export const currentStamp = () => new Date().toISOString()
export const inInbox = (lead: Prospect) => !lead.recovery || lead.recovery === 'Recuperado'
export const isVisit = (lead: Prospect) => ['Visita agendada', 'Operación cerrada'].includes(lead.status)
export const isContacted = (lead: Prospect) => !['Nuevo', 'Archivado'].includes(lead.status)
export const isQualified = (lead: Prospect) => ['Calificado', 'Visita agendada', 'Operación cerrada'].includes(lead.status)
export const manualProspects = (leads: Prospect[]) => leads.filter(lead => lead.id.startsWith('demo-') && inInbox(lead))
export const emptyStat: Stat = { spend: 0, impressions: 0, clicks: 0, meta: 0, crm: 0, contacted: 0, qualified: 0, visits: 0, sales: 0 }
export const sumStats = (rows: Stat[]): Stat => rows.reduce((total, row) => ({
  spend: total.spend + row.spend, impressions: total.impressions + row.impressions, clicks: total.clicks + row.clicks, meta: total.meta + row.meta,
  crm: total.crm + row.crm, contacted: total.contacted + row.contacted, qualified: total.qualified + row.qualified, visits: total.visits + row.visits, sales: total.sales + row.sales,
}), emptyStat)

export type Period = '7' | '14' | '30' | '90' | 'custom'
export interface Range { start: string; end: string }
export const firstDay = shiftDay(demoDay, -89)
export const presetRange = (period: Period): Range => ({ start: shiftDay(demoDay, -(Number(period) || 30) + 1), end: demoDay })
export const rangeDays = (range: Range) => Math.round((Date.parse(range.end) - Date.parse(range.start)) / 86400000) + 1
export const priorRange = (range: Range): Range => ({ start: shiftDay(range.start, -rangeDays(range)), end: shiftDay(range.start, -1) })
export const inRange = (date: string, range: Range) => date.slice(0, 10) >= range.start && date.slice(0, 10) <= range.end
export const formatRange = (range: Range) => dateLabel(range.start) + ' – ' + dateLabel(range.end, true)

export function filterStats(campaignIds: string[], range?: Range, leads: Prospect[] = []) {
  const historical = metrics.filter(row => campaignIds.includes(row.campaignId) && (!range || inRange(row.date, range)))
  const extra = manualProspects(leads).filter(lead => lead.campaignId && campaignIds.includes(lead.campaignId) && (!range || inRange(lead.received, range)))
  return [...historical, ...extra.map(lead => ({
    ...emptyStat, date: lead.received.slice(0, 10), campaignId: lead.campaignId!, meta: Number(lead.channel === 'Meta Ads'), crm: 1, contacted: Number(isContacted(lead)),
    qualified: Number(isQualified(lead)), visits: Number(isVisit(lead)), sales: Number(lead.status === 'Operación cerrada'),
  }))]
}

export function chartBuckets(range: Range, points = 12): Range[] {
  const days = rangeDays(range)
  const step = Math.max(1, Math.ceil(days / points))
  return Array.from({ length: Math.max(0, Math.ceil(days / step)) }, (_, i) => ({
    start: shiftDay(range.start, i * step), end: shiftDay(range.start, Math.min((i + 1) * step, days) - 1),
  }))
}

export function channelStats(range: Range, campaignIds: string[], leads: Prospect[]) {
  const history = otherChannelHistory.filter(row => inRange(row.date, range))
  const metaRows = filterStats(campaignIds, range)
  const extra = manualProspects(leads).filter(lead => inRange(lead.received, range))
  return channels.map((channel, i) => extra.filter(lead => lead.channel === channel).length + (
    i === 0 ? sumStats(metaRows).crm : history.reduce((total, row) => total + row.values[i], 0)
  ))
}

export const trackingEvents = [
  { name: 'PageView', title: 'Vista de página', kind: 'Web', browser: 3247, server: 2850, dedup: 2780 },
  { name: 'ViewContent', title: 'Vista de propiedad', kind: 'Web', browser: 2014, server: 1885, dedup: 1820 },
  { name: 'Lead', title: 'Formulario enviado', kind: 'Web', browser: 238, server: 257, dedup: 217 },
  { name: 'Contact', title: 'Contacto iniciado', kind: 'Web', browser: 106, server: 101, dedup: 99 },
  { name: 'Schedule', title: 'Solicitud de visita', kind: 'Web', browser: 38, server: 41, dedup: 36 },
  { name: 'Prospecto calificado', title: 'Etapa comercial', kind: 'CRM', browser: 0, server: 0, dedup: 0 },
  { name: 'Visita agendada', title: 'Actividad comercial', kind: 'CRM', browser: 0, server: 0, dedup: 0 },
  { name: 'Operación cerrada', title: 'Conversión comercial', kind: 'CRM', browser: 0, server: 0, dedup: 0 },
]
