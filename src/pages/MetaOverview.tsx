import { Activity, AlertCircle, ArrowRight, BarChart3, CircleDollarSign, Crosshair, Eye, Megaphone, MousePointer2, RefreshCw, Settings, TrendingUp, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ChartPanel, TrendChart } from '../components/charts'
import { AccountSelector, Button, ButtonLink, Checkbox, DateRangeSelector, EmptyState, MetricCard, PageHeader, Panel, SectionHeader, Segmented, StatusBadge, Table, Tabs, TextLink } from '../components/ui'
import { accounts, findProperty, placements, portfolios } from '../data/mock'
import { chartBuckets, dateLabel, filterStats, formatRange, money, num, pct, presetRange, priorRange, rangeDays, ratio, sumStats, timeLabel } from '../data/metrics'
import { useStore } from '../data/store'
import type { Stat } from '../types'

export const metaRoot = '/marketing/meta'
export const campaignRoot = metaRoot + '/campanas'
export const formRoot = metaRoot + '/formularios'
export const leadRoot = metaRoot + '/leads'
export const wizardRoot = campaignRoot + '/nueva'

const metaTabs = [
  ['Rendimiento', ''], ['Campañas', '/campanas'], ['Formularios', '/formularios'], ['Leads', '/leads'], ['Creatividades', '/creatividades'], ['Automatizaciones', '/automatizaciones'],
]
export function MetaLayout() {
  const { data } = useStore()
  return <div className="page"><PageHeader title="Meta Ads" description="Gestiona la publicidad y la captación de prospectos de tu oficina.">
    <StatusBadge>{data.integration.connected ? 'Conectado' : 'Desconectado'}</StatusBadge><ButtonLink to={metaRoot + '/configuracion'}><Settings size={16} /> Configuración</ButtonLink>
  </PageHeader><Tabs items={metaTabs.map(([label, path]) => ({ label, to: metaRoot + path, end: !path }))} /><Outlet /></div>
}

export function StatTrend({ ids, range, compare }: { ids: string[]; range: ReturnType<typeof presetRange>; compare: boolean }) {
  const { data } = useStore()
  const [metric, setMetric] = useState('Inversión')
  const current = filterStats(ids, range, data.prospects)
  const previous = priorRange(range)
  const measure = (stat: Stat) => metric === 'Leads de Meta' ? stat.meta : metric === 'Costo por lead' ? ratio(stat.spend, stat.meta) : stat.spend
  const priorBuckets = chartBuckets(previous)
  const hasComparison = compare && filterStats(ids, previous, data.prospects).length > 0
  const points = chartBuckets(range).map((bucket, i) => ({
    label: dateLabel(bucket.start),
    values: [
      current.some(row => row.date >= bucket.start && row.date <= bucket.end) ? measure(sumStats(filterStats(ids, bucket, data.prospects))) : null,
      hasComparison && filterStats(ids, priorBuckets[i], data.prospects).length ? measure(sumStats(filterStats(ids, priorBuckets[i], data.prospects))) : null,
    ],
  }))
  return <ChartPanel title="Evolución del rendimiento" description={formatRange(range) + (hasComparison ? ' · vs. ' + formatRange(previous) : compare ? ' · Período anterior sin datos' : '')} actions={<Segmented items={['Inversión', 'Leads de Meta', 'Costo por lead']} value={metric} set={setMetric} />}>
    <TrendChart points={points} series={[{ label: 'Período seleccionado', color: '#d52246', fill: true }, ...(hasComparison ? [{ label: 'Período anterior', color: '#8d9abc', dashed: true }] : [])]} height={246} title="Evolución de la inversión y los resultados" format={metric === 'Leads de Meta' ? num : value => money(value)} />
  </ChartPanel>
}

export function Performance() {
  const { data, sync } = useStore()
  const [account, setAccount] = useState('')
  const [range, setRange] = useState(presetRange('30'))
  const [compare, setCompare] = useState(true)
  const [group, setGroup] = useState('Propiedad')
  const [breakdownMetric, setBreakdownMetric] = useState('Prospectos')
  const activeAccount = data.integration.accounts.includes(account) ? account : ''
  const chosen = accounts.find(item => item.id === activeAccount)
  const displayPortfolio = chosen ? portfolios.find(item => item.id === chosen.portfolioId)?.name : portfolios.filter(item => accounts.some(a => a.portfolioId === item.id && data.integration.accounts.includes(a.id))).map(item => item.name).join(' · ')
  const campaigns = data.campaigns.filter(item => (!activeAccount || item.accountId === activeAccount) && data.integration.accounts.includes(item.accountId))
  const ids = campaigns.map(item => item.id)
  const currentRows = filterStats(ids, range, data.prospects)
  const priorRows = filterStats(ids, priorRange(range), data.prospects)
  const stats = sumStats(currentRows)
  const prior = sumStats(priorRows)
  const difference = (value: number | null, previous: number | null) => compare && value !== null && previous ? (value - previous) / previous : null
  // The period reach is estimated once from impressions using a modeled period frequency.
  const estimatedFrequency = 1.4 + Math.log10(Math.max(1, rangeDays(range))) * .86
  const reach = stats.impressions ? Math.round(stats.impressions / estimatedFrequency) : 0
  const costs = [
    { label: 'Inversión', value: money(stats.spend), icon: Wallet, tone: 'rose', old: difference(stats.spend, prior.spend), source: 'Meta · MXN' },
    { label: 'Leads atribuidos', value: num(stats.meta), icon: Crosshair, tone: 'blue', old: difference(stats.meta, prior.meta), source: 'Meta · Atribución publicitaria' },
    { label: 'Prospectos recibidos', value: num(stats.crm), icon: Users, tone: 'green', old: difference(stats.crm, prior.crm), source: 'BetterBroker · Con atribución' },
    { label: 'Costo por lead', value: money(ratio(stats.spend, stats.meta), 2), icon: CircleDollarSign, tone: 'purple', old: difference(ratio(stats.spend, stats.meta), ratio(prior.spend, prior.meta)), source: 'Meta · MXN', inverse: true },
    { label: 'Costo por prospecto', value: money(ratio(stats.spend, stats.crm), 2), icon: TrendingUp, tone: 'amber', old: difference(ratio(stats.spend, stats.crm), ratio(prior.spend, prior.crm)), source: 'BetterBroker · MXN', inverse: true },
  ]
  const secondary = [
    ['Impresiones', num(stats.impressions)], ['Alcance estimado', reach ? num(reach) : '—'], ['Frecuencia', reach ? (stats.impressions / reach).toFixed(2) : '—'],
    ['Clics', num(stats.clicks)], ['CTR', pct(ratio(stats.clicks, stats.impressions))], ['CPC', money(ratio(stats.spend, stats.clicks), 2)],
    ['CPM', money(ratio(stats.spend * 1000, stats.impressions), 2)],
  ]
  const funnel = [
    ['Impresiones', stats.impressions], ['Clics', stats.clicks], ['Leads de Meta', stats.meta], ['Prospectos recibidos', stats.crm],
    ['Contactados', stats.contacted], ['Calificados', stats.qualified], ['Visitas', stats.visits], ['Operaciones', stats.sales],
  ] as const
  const campaignStats = campaigns.map(item => ({ item, stat: sumStats(currentRows.filter(row => row.campaignId === item.id)) })).sort((a, b) => b.stat.spend - a.stat.spend)
  const split = (stat: Stat, index: number, count: number): Stat => {
    const share = (value: number) => Math.round(value * (index + 1) / count) - Math.round(value * index / count)
    return { spend: share(stat.spend), impressions: share(stat.impressions), clicks: share(stat.clicks), meta: share(stat.meta), crm: share(stat.crm), contacted: share(stat.contacted), qualified: share(stat.qualified), visits: share(stat.visits), sales: share(stat.sales) }
  }
  const rows = group === 'Propiedad' ? [...new Set(campaigns.map(item => item.propertyId))].map(id => ({ id, name: findProperty(id)?.name || 'Sin propiedad', url: id ? '/propiedades/' + id : '', stat: sumStats(campaignStats.filter(entry => entry.item.propertyId === id).map(entry => entry.stat)) }))
    : group === 'Ubicación' ? placements.map(name => ({ id: name, name, url: '', stat: sumStats(campaignStats.filter(entry => entry.item.placements.includes(name)).map(entry => split(entry.stat, entry.item.placements.indexOf(name), entry.item.placements.length))) }))
    : data.ads.filter(ad => ids.includes(ad.campaignId)).map(ad => {
      const siblings = data.ads.filter(item => item.campaignId === ad.campaignId)
      const base = campaignStats.find(entry => entry.item.id === ad.campaignId)!.stat
      return { id: ad.id, name: ad.name, url: campaignRoot + '/' + ad.campaignId + '/anuncios', stat: split(base, siblings.indexOf(ad), siblings.length) }
    })
  const rowMetric = (row: (typeof rows)[number]) => breakdownMetric === 'Gasto' ? row.stat.spend : breakdownMetric === 'Clics' ? row.stat.clicks : row.stat.crm
  const topRows = [...rows].filter(row => rowMetric(row) > 0).sort((a, b) => rowMetric(b) - rowMetric(a)).slice(0, 5)
  const maxValue = topRows.length ? rowMetric(topRows[0]) : 0
  const best = campaignStats.filter(item => item.stat.meta).sort((a, b) => a.stat.spend / a.stat.meta - b.stat.spend / b.stat.meta)[0]
  const costly = campaignStats.filter(item => item.stat.meta).sort((a, b) => b.stat.spend / b.stat.meta - a.stat.spend / a.stat.meta)[0]
  const noResults = campaignStats.find(item => item.stat.spend && !item.stat.meta)
  const sampleFrequencyAd = campaignStats.find(item => item.stat.impressions)?.item
  const errors = data.prospects.filter(item => item.recovery === 'Error').length
  return <div className="stack">
    <Panel className="toolbar performance-toolbar">
      <div className="account-control"><span className="metric-icon blue"><BarChart3 size={17} /></span><div><small>Cuenta publicitaria</small><AccountSelector value={activeAccount} onChange={setAccount} choices={data.integration.accounts} /></div></div>
      <div className="account-meta"><strong>{displayPortfolio || 'Sin activos seleccionados'}</strong><small>Última sincronización · {timeLabel(data.integration.sync)}</small></div>
      <div className="row-actions"><Button onClick={sync} aria-label="Actualizar rendimiento" title="Actualizar rendimiento" className="icon-btn"><RefreshCw size={16} /></Button><DateRangeSelector range={range} onChange={setRange} /><Checkbox checked={compare} onChange={setCompare}>Comparar período anterior</Checkbox></div>
    </Panel>
    <div className="metric-grid five">{costs.map(item => <MetricCard key={item.label} {...item} detail={item.source} delta={item.old} />)}</div>
    <Panel className="secondary-metrics">{secondary.map(([label, value], index) => <div key={label}><small>{index === 0 ? <Eye size={13} /> : index === 3 ? <MousePointer2 size={13} /> : null}{label}</small><strong>{value}</strong></div>)}</Panel>
    <div className="dashboard-grid meta-grid">
      <StatTrend ids={ids} range={range} compare={compare} />
      <ChartPanel title="Gasto por campaña" description="Principales campañas · MXN">
        <div className="spend-list">{campaignStats.filter(entry => entry.stat.spend).slice(0, 5).map(({ item, stat }) => <div key={item.id}><div><TextLink to={campaignRoot + '/' + item.id}>{item.name}</TextLink><strong>{money(stat.spend)}</strong></div><span><i style={{ width: (ratio(stat.spend, stats.spend) ?? 0) * 100 + '%' }} /></span></div>)}
        {!stats.spend && <EmptyState title="Sin gasto disponible" description="Cambia el período o la cuenta publicitaria." />}</div>
      </ChartPanel>
    </div>
    <Panel className="fitted-panel"><SectionHeader title="Embudo comercial" description="Resultados con vínculo conocido a publicidad. La atribución del CRM puede ser parcial." /><div className="funnel-grid">{funnel.map(([label, value], i) => <div key={label} className={i < 3 ? 'funnel-meta' : 'funnel-crm'}><small>{i < 3 ? 'Meta' : 'BetterBroker'}</small><strong>{num(value)}</strong><span>{label}</span>{i < funnel.length - 1 && <ArrowRight size={12} />}</div>)}</div></Panel>
    <Panel><div className="panel-heading"><SectionHeader title="Desglose de resultados" description="Resultados, costos y clics por dimensión"><Segmented items={['Propiedad', 'Ubicación', 'Anuncio']} value={group} set={setGroup} /></SectionHeader></div>
      <div className="breakdown-chart">
        <Segmented items={['Prospectos', 'Gasto', 'Clics']} value={breakdownMetric} set={setBreakdownMetric} />
        {topRows.length ? <ul aria-label={'Principales resultados por ' + group.toLowerCase()}>
          {topRows.map(row => <li key={row.id}>
            {row.url ? <TextLink to={row.url}>{row.name}</TextLink> : <span>{row.name}</span>}
            <span className="breakdown-track"><i style={{ width: rowMetric(row) / maxValue * 100 + '%' }} /></span>
            <strong>{breakdownMetric === 'Gasto' ? money(rowMetric(row)) : num(rowMetric(row))}</strong>
          </li>)}
        </ul> : <p className="muted">Sin actividad para la métrica seleccionada.</p>}
      </div>
      <Table headers={[group, 'Inversión', 'Leads de Meta', 'Prospectos CRM', 'Costo por lead', 'CTR']} empty={!rows.length}>{rows.sort((a, b) => b.stat.spend - a.stat.spend).map(row => <tr key={row.id}><td>{row.url ? <TextLink to={row.url}>{row.name}</TextLink> : row.name}</td><td>{money(row.stat.spend)}</td><td>{num(row.stat.meta)}</td><td>{num(row.stat.crm)}</td><td>{money(ratio(row.stat.spend, row.stat.meta), 2)}</td><td>{pct(ratio(row.stat.clicks, row.stat.impressions))}</td></tr>)}</Table>
    </Panel>
    <Panel className="fitted-panel"><SectionHeader title="Diagnóstico y recomendaciones" description="Observaciones simuladas para revisión del equipo." /><div className="recommendations">
      {[
        { icon: CircleDollarSign, label: 'Costo por lead elevado', text: costly ? costly.item.name + ' · ' + money(ratio(costly.stat.spend, costly.stat.meta), 2) + ' MXN por lead.' : 'Sin costo comparable en el período.', tone: 'amber', to: costly && campaignRoot + '/' + costly.item.id },
        { icon: TrendingUp, label: 'Mejor rendimiento', text: best ? best.item.name + ' registra el CPL más bajo.' : 'Sin campañas con leads en este período.', tone: 'green', to: best && campaignRoot + '/' + best.item.id },
        { icon: Activity, label: 'Frecuencia alta', text: sampleFrequencyAd ? 'El anuncio principal de ' + sampleFrequencyAd.name + ' merece una revisión de frecuencia.' : 'Sin anuncios con actividad.', tone: 'amber', to: sampleFrequencyAd && campaignRoot + '/' + sampleFrequencyAd.id + '/anuncios' },
        { icon: Megaphone, label: 'Campaña sin resultados', text: noResults ? noResults.item.name + ' tiene gasto y aún no registra leads.' : 'Sin campañas con gasto y cero leads.', tone: 'rose', to: noResults && campaignRoot + '/' + noResults.item.id },
        { icon: Wallet, label: 'Presupuesto próximo a agotarse', text: 'Revisa el saldo estimado de la cuenta de la oficina.', tone: 'amber', to: campaignRoot },
        { icon: AlertCircle, label: 'Recepción de leads', text: errors ? errors + ' registro(s) requieren recuperación.' : 'La recepción de los registros de ejemplo está al día.', tone: 'rose', to: leadRoot },
      ].map(({ icon: Icon, label, text, tone, to }) => <div key={label}><span className={'metric-icon ' + tone}><Icon size={16} /></span><div><strong>{label}</strong><p>{text}</p></div>{to && <ButtonLink className="icon-btn" kind="ghost" to={to}><ArrowRight size={16} /><span className="sr-only">Revisar {label}</span></ButtonLink>}</div>)}
    </div></Panel>
  </div>
}
