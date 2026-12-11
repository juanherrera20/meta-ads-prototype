import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, CalendarCheck, CircleDollarSign, Crosshair, Megaphone, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChartPanel, DonutChart, TrendChart } from '../components/charts'
import { Avatar, ButtonLink, DateRangeSelector, MetricCard, PageHeader, Panel, SectionHeader, StatusBadge } from '../components/ui'
import { channelColors, channels, employees, office, properties } from '../data/mock'
import { channelStats, chartBuckets, dateLabel, filterStats, formatRange, inRange, isContacted, isVisit, manualProspects, money, num, pct, presetRange, priorRange, ratio, sumStats } from '../data/metrics'
import { useStore } from '../data/store'

export default function Dashboard() {
  const { data } = useStore()
  const [range, setRange] = useState(presetRange('30'))
  const campaigns = data.campaigns.map(item => item.id)
  const totals = channelStats(range, campaigns, data.prospects)
  const previous = channelStats(priorRange(range), campaigns, data.prospects)
  const total = totals.reduce((sum, n) => sum + n, 0)
  const pastTotal = previous.reduce((sum, n) => sum + n, 0)
  const current = sumStats(filterStats(campaigns, range, data.prospects))
  const past = sumStats(filterStats(campaigns, priorRange(range), data.prospects))
  const change = (value: number, pastValue: number) => ratio(value - pastValue, pastValue)
  const leads = data.prospects.filter(lead => inRange(lead.received, range) && (!lead.recovery || lead.recovery === 'Recuperado'))
  const historicalOther = totals.slice(1).reduce((sum, value) => sum + value, 0)
  const visits = current.visits + Math.round(historicalOther * .12)
  const operations = current.sales + Math.round(historicalOther * .027)
  const chartData = chartBuckets(range, 9).map(bucket => ({
    label: dateLabel(bucket.start), values: channelStats(bucket, campaigns, data.prospects),
  }))
  const rank = properties.map((property, i) => ({
    property,
    total: sumStats(filterStats(data.campaigns.filter(campaign => campaign.propertyId === property.id).map(campaign => campaign.id), range, data.prospects)).crm +
      Math.round(historicalOther * [0.22, 0.19, 0.15, 0.12, 0.12, 0.07, 0.07, 0.06][i]) +
      manualProspects(leads).filter(lead => !lead.campaignId && lead.propertyId === property.id).length,
  })).sort((a, b) => b.total - a.total).slice(0, 4)
  const funnel = [
    { label: 'Prospectos asignados', number: Math.round(total * .78), color: '#d52246' },
    { label: 'Prospectos contactados', number: current.contacted + Math.round(historicalOther * .53), color: '#5c6ceb' },
    { label: 'En seguimiento', number: Math.max(current.qualified, Math.round(total * .29)), color: '#8795f3' },
    { label: 'Visitas agendadas', number: visits, color: '#169971' },
  ]
  const advertisingDelta = change(current.spend, past.spend)
  return <div className="page dashboard">
    <PageHeader title="Panel general" description={'Resumen de actividad, captación y marketing de ' + office + '.'}>
      <span className="header-date">{formatRange(range)}</span><DateRangeSelector range={range} onChange={setRange} />
    </PageHeader>
    <div className="metric-grid four">
      <MetricCard label="Propiedades activas" value={properties.filter(p => p.status !== 'Reservada').length} icon={Building2} tone="rose" detail="En venta y en renta" />
      <MetricCard label="Prospectos recibidos" value={num(total)} icon={Users} tone="blue" delta={change(total, pastTotal)} detail="vs. período anterior" />
      <MetricCard label="Visitas agendadas" value={num(visits)} icon={CalendarCheck} tone="green" delta={change(visits, past.visits + Math.round(previous.slice(1).reduce((sum, n) => sum + n, 0) * .12))} detail="vs. período anterior" />
      <MetricCard label="Operaciones comerciales" value={num(operations)} icon={BriefcaseBusiness} tone="purple" detail="Operaciones cerradas" />
    </div>
    <div className="dashboard-grid">
      <ChartPanel title="Evolución de prospectos" description="Prospectos recibidos por canal de captación" actions={<span className="subtle-pill">Todos los canales</span>}>
        <TrendChart title="Evolución de prospectos por canal" points={chartData} series={channels.map((label, i) => ({ label, color: channelColors[i] }))} height={230} fill />
      </ChartPanel>
      <ChartPanel title="Distribución de prospectos" description="Participación por canal de origen" className="distribution">
        <DonutChart data={channels.map((label, i) => ({ label, color: channelColors[i], value: totals[i] }))} />
      </ChartPanel>
    </div>
    <div className="dashboard-grid">
      <Panel className="fitted-panel">
        <SectionHeader title="Propiedades con mayor captación" description="Ranking de prospectos del período"><ButtonLink to="/propiedades" kind="ghost">Ver propiedades <ArrowRight size={15} /></ButtonLink></SectionHeader>
        <div className="property-ranking">{rank.map(({ property, total: count }, index) => <Link to={'/propiedades/' + property.id} key={property.id}>
          <span className="rank-index">{String(index + 1).padStart(2, '0')}</span><img src={property.images[0]} alt="" /><span className="rank-property"><strong>{property.name}</strong><small>{property.location}</small></span><span className="rank-count"><strong>{num(count)}</strong><small>prospectos</small></span><ArrowUpRight size={15} />
        </Link>)}</div>
      </Panel>
      <Panel className="fitted-panel advertising-card">
        <SectionHeader title="Resumen publicitario" description="Meta Ads · Facebook e Instagram"><span className="metric-icon rose"><Megaphone size={17} /></span></SectionHeader>
        <div className="ad-summary-main"><div><small>Inversión publicitaria</small><strong>{money(current.spend)} <span>MXN</span></strong></div>{advertisingDelta !== null && <span className="delta red">{advertisingDelta >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{pct(Math.abs(advertisingDelta))}</span>}</div>
        <div className="ad-summary-row"><span><Users size={15} /> Prospectos recibidos</span><strong>{num(totals[0])}</strong></div>
        <div className="ad-summary-row"><span><CircleDollarSign size={15} /> Costo por prospecto</span><strong>{money(ratio(current.spend, current.crm), 2)}</strong></div>
        <ButtonLink to="/marketing/meta" kind="secondary">Ver rendimiento en Meta Ads <ArrowRight size={15} /></ButtonLink>
      </Panel>
    </div>
    <div className="dashboard-grid">
      <Panel className="fitted-panel"><SectionHeader title="Rendimiento comercial" description="Progreso de los prospectos de todos los canales"><Crosshair size={18} className="muted" /></SectionHeader>
        <div className="mini-funnel">{funnel.map(item => <div key={item.label}><span>{item.label}</span><div><i style={{ width: (ratio(item.number, total) ?? 0) * 100 + '%', background: item.color }} /></div><strong>{num(item.number)}</strong></div>)}</div>
        <div className="ad-summary-row"><span>Conversión comercial</span><strong>{pct(ratio(operations, total))}</strong></div>
      </Panel>
      <Panel className="fitted-panel"><SectionHeader title="Actividad del equipo" description="Prospectos recientes visibles en el CRM" /><div className="staff-list">{employees.map(item => <div key={item.id}><Avatar employee={item.id} /><span><strong>{item.name}</strong><small>{item.role}</small></span><StatusBadge tone="gray" dot={false}>{leads.filter(lead => lead.employee === item.id && (isContacted(lead) || isVisit(lead))).length + ' gestionados'}</StatusBadge></div>)}</div></Panel>
    </div>
  </div>
}
