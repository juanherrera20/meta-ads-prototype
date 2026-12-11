import { ArrowLeft, ArrowRight, BarChart3, Building2, ExternalLink, Layers3, Megaphone, Pencil, Plus, RefreshCw, SlidersHorizontal, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AccountSelector, Button, ButtonLink, DateRangeSelector, Details, Dialog, EmptyState, Field, Info, Menu, MetricCard, Options, Panel, SearchInput, SectionHeader, Select, StatusBadge, Switch, Table, Tabs, TextLink, matches } from '../components/ui'
import { accountName, campaignStatuses, demoDay, findProperty, landingUrl, objectives, pageName, properties, propertyUrl } from '../data/mock'
import { dateLabel, filterStats, inRange, money, num, pct, presetRange, ratio, sumStats, timeLabel, type Range } from '../data/metrics'
import { newId, useStore } from '../data/store'
import type { Campaign } from '../types'
import { StatTrend, campaignRoot, formRoot, leadRoot, wizardRoot } from './MetaOverview'

export function CampaignTable({ campaigns, range, compact = false }: { campaigns: Campaign[]; range?: Range; compact?: boolean }) {
  const { data, saveCampaign, notify } = useStore()
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<{ item: Campaign; mode: 'property' | 'manager' }>()
  const [propertyId, setPropertyId] = useState('')
  const toggle = (item: Campaign) => {
    const active = item.status !== 'Activa'
    saveCampaign({ ...item, status: active ? 'Activa' : 'Pausada' }, active)
    notify(active ? 'Campaña activada en la demostración.' : 'Campaña pausada.')
  }
  const duplicate = (item: Campaign) => {
    const copy = { ...item, id: newId('campaign'), name: item.name + ' · Copia', status: 'Borrador' as const, created: demoDay }
    saveCampaign(copy, false)
    notify('Campaña duplicada como borrador.')
    navigate(campaignRoot + '/' + copy.id)
  }
  return <>
    <Table headers={compact ? ['Campaña', 'Estado', 'Gasto', 'Resultados', 'Costo por resultado', ''] : ['Campaña', 'Estado', 'Objetivo', 'Propiedad', 'Presupuesto', 'Gasto', 'Resultados', 'Costo por resultado', 'Creación', '']} empty={!campaigns.length} caption="Campañas publicitarias">
      {campaigns.map(item => {
        const stat = sumStats(filterStats([item.id], range, data.prospects))
        const result = item.objective === objectives[0] ? stat.clicks : stat.meta
        const property = findProperty(item.propertyId)
        const route = campaignRoot + '/' + item.id
        return <tr key={item.id}><td><TextLink to={route}>{item.name}</TextLink>{!compact && <small className="cell-detail">{accountName(item.accountId)}</small>}</td><td><StatusBadge>{item.status}</StatusBadge></td>
          {!compact && <><td>{item.objective}</td><td>{property ? <TextLink to={'/propiedades/' + property.id}>{property.name}</TextLink> : '—'}</td><td>{money(item.budget)}<small className="cell-detail">{item.budgetType === 'Diario' ? 'por día' : 'total'}</small></td></>}
          <td>{money(stat.spend)}</td><td>{num(result)}<small className="cell-detail">{item.objective === objectives[0] ? 'clics' : 'leads'}</small></td><td>{money(ratio(stat.spend, result), 2)}</td>{!compact && <td className="nowrap">{dateLabel(item.created, true)}</td>}
          <td><Menu label={'Acciones de ' + item.name} items={[
            { label: 'Ver detalle', to: route }, { label: 'Ver rendimiento', to: route + '/rendimiento' }, { label: 'Editar', to: route + '/editar' }, { label: 'Duplicar', run: () => duplicate(item) },
            { label: item.status === 'Activa' ? 'Pausar' : 'Activar', run: () => toggle(item) },
            { label: 'Asociar propiedad', run: () => { setPropertyId(item.propertyId); setDialog({ item, mode: 'property' }) } },
            { label: 'Abrir en Ads Manager', run: () => setDialog({ item, mode: 'manager' }) },
          ]} /></td></tr>
      })}
    </Table>
    {dialog && <Dialog title={dialog.mode === 'property' ? 'Asociar propiedad' : 'Ads Manager · Demostración'} onClose={() => setDialog(undefined)}>
      {dialog.mode === 'property' ? <div className="stack"><Field label="Propiedad"><Select value={propertyId} onChange={event => setPropertyId(event.target.value)}><option value="">Sin propiedad</option><Options items={properties} /></Select></Field><Button kind="primary" onClick={() => {
        const officeLanding = data.landings.find(landing => landing.id === dialog.item.landingId && landing.type === 'Oficina' && landing.published)
        const landing = officeLanding || data.landings.find(item => item.propertyId === propertyId && item.type === 'Propiedad' && item.published)
        saveCampaign({ ...dialog.item, propertyId, landingId: dialog.item.destination === 'Landing personalizada' ? landing?.id : undefined, destination: dialog.item.destination === 'Landing personalizada' && !landing ? 'Ficha pública' : dialog.item.destination }, false)
        notify('Asociación de propiedad guardada.')
        setDialog(undefined)
      }}>Guardar asociación</Button></div> : <div className="stack"><Info>Vista simulada de Meta Ads Manager.</Info><Details items={[{ label: 'Campaña', value: dialog.item.name }, { label: 'Cuenta publicitaria', value: accountName(dialog.item.accountId) }]} /><ButtonLink to={campaignRoot + '/' + dialog.item.id} kind="primary">Ver campaña en BetterBroker <ArrowRight size={15} /></ButtonLink></div>}
    </Dialog>}
  </>
}

export function Campaigns() {
  const { data, sync } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [objective, setObjective] = useState('')
  const [account, setAccount] = useState('')
  const [range, setRange] = useState(presetRange('90'))
  const [filterPeriod, setFilterPeriod] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const propertyId = params.get('propiedad') || ''
  const rows = data.campaigns.filter(item => matches(query, item.name, findProperty(item.propertyId)?.name, findProperty(item.propertyId)?.ref) &&
    (!account || item.accountId === account) && (!status || item.status === status) && (!objective || item.objective === objective) && (!propertyId || item.propertyId === propertyId) &&
    (!filterPeriod || inRange(item.created, range) || filterStats([item.id], range, data.prospects).length > 0))
  return <div className="stack">
    <SectionHeader title="Campañas publicitarias" description="Gestiona campañas vinculadas a la oficina y sus propiedades."><Button onClick={sync}><RefreshCw size={15} /> Sincronizar</Button><ButtonLink to={wizardRoot + (propertyId ? '?propiedad=' + propertyId : '')} kind="primary"><Plus size={16} /> Crear campaña</ButtonLink></SectionHeader>
    <Panel><div className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Buscar campaña o propiedad…" /><AccountSelector value={account} onChange={setAccount} /><Button onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><SlidersHorizontal size={15} /> Filtros{[status, objective, propertyId, filterPeriod].filter(Boolean).length ? ' (' + [status, objective, propertyId, filterPeriod].filter(Boolean).length + ')' : ''}</Button>
      <span className="toolbar-count">{rows.length} campañas · MXN</span></div>
      {(expanded || propertyId) && <div className="filters">
        <Select aria-label="Estado de campaña" value={status} onChange={event => setStatus(event.target.value)}><option value="">Todos los estados</option><Options items={campaignStatuses} /></Select>
        <Select aria-label="Objetivo" value={objective} onChange={event => setObjective(event.target.value)}><option value="">Todos los objetivos</option><Options items={objectives} /></Select>
        <Select aria-label="Propiedad" value={propertyId} onChange={event => setParams(event.target.value ? { propiedad: event.target.value } : {})}><option value="">Todas las propiedades</option><Options items={properties} /></Select>
        <DateRangeSelector range={range} onChange={value => { setRange(value); setFilterPeriod(true) }} />
        <Button kind="ghost" onClick={() => { setStatus(''); setObjective(''); setQuery(''); setAccount(''); setFilterPeriod(false); setParams({}) }}>Limpiar filtros</Button>
      </div>}
      <CampaignTable campaigns={rows} range={filterPeriod ? range : undefined} />
    </Panel>
  </div>
}

const detailTabs = [['Resumen', ''], ['Conjuntos de anuncios', '/conjuntos'], ['Anuncios', '/anuncios'], ['Rendimiento', '/rendimiento'], ['Prospectos', '/prospectos'], ['Configuración', '/configuracion']]
export function CampaignDetail({ tab = '' }: { tab?: string }) {
  const { campaignId } = useParams()
  const { data, setData, saveCampaign, notify } = useStore()
  const [range, setRange] = useState(presetRange('30'))
  const [manager, setManager] = useState(false)
  const item = data.campaigns.find(campaign => campaign.id === campaignId)
  if (!item) return <EmptyState title="La campaña no está disponible" description="Consulta las campañas de la oficina."><ButtonLink to={campaignRoot}>Volver a campañas</ButtonLink></EmptyState>
  const root = campaignRoot + '/' + item.id
  const property = findProperty(item.propertyId)
  const form = data.forms.find(record => record.id === item.formId)
  const sets = data.sets.filter(set => set.campaignId === item.id)
  const ads = data.ads.filter(ad => ad.campaignId === item.id)
  const leads = data.prospects.filter(lead => lead.campaignId === item.id)
  const stat = sumStats(filterStats([item.id], tab === 'rendimiento' ? range : undefined, data.prospects))
  const landing = item.destination === 'Landing personalizada' ? data.landings.find(record => record.id === item.landingId || (!item.landingId && record.propertyId === item.propertyId && record.type === 'Propiedad')) : undefined
  const landingView = landing?.type === 'Oficina' ? '/vista/oficina' : property ? '/vista/' + property.id : ''
  const destination = item.destination === 'WhatsApp' ? 'WhatsApp Business · Oficina Polanco' : item.destination === 'Formulario instantáneo' ? form?.name || item.destination : landing ? landingUrl(landing) : item.propertyId ? propertyUrl(item.propertyId) : 'Sin destino asociado'
  const toggleSet = (id: string, active: boolean) => {
    setData(previous => ({ ...previous, sets: previous.sets.map(set => set.id === id ? { ...set, active } : set) }))
    notify(active ? 'Conjunto habilitado.' : 'Conjunto pausado.')
  }
  const toggleAd = (id: string, active: boolean) => {
    setData(previous => ({ ...previous, ads: previous.ads.map(ad => ad.id === id ? { ...ad, active } : ad) }))
    notify(active ? 'Anuncio habilitado.' : 'Anuncio pausado.')
  }
  return <div className="stack">
    <Link to={campaignRoot} className="back-link"><ArrowLeft size={15} /> Volver a campañas</Link>
    <div className="entity-header"><div><div className="inline-heading"><h2>{item.name}</h2><StatusBadge>{item.status}</StatusBadge></div><p>{accountName(item.accountId)} · {item.objective} · {dateLabel(item.created, true)}</p></div>
      <div className="row-actions"><ButtonLink to={root + '/editar'}><Pencil size={15} /> Editar</ButtonLink><Button kind={item.status === 'Activa' ? 'secondary' : 'primary'} onClick={() => { saveCampaign({ ...item, status: item.status === 'Activa' ? 'Pausada' : 'Activa' }, item.status !== 'Activa'); notify(item.status === 'Activa' ? 'Campaña pausada.' : 'Campaña activada en la demostración.') }}>{item.status === 'Activa' ? 'Pausar campaña' : 'Activar campaña'}</Button></div></div>
    <Tabs items={detailTabs.map(([label, suffix]) => ({ label, to: root + suffix, end: !suffix }))} />
    {(!tab || tab === 'rendimiento') && <div className="metric-grid four">
      <MetricCard label="Inversión" value={money(stat.spend)} icon={Wallet} detail="Meta · MXN" /><MetricCard label="Leads atribuidos" value={num(stat.meta)} icon={Megaphone} tone="blue" detail="Meta" /><MetricCard label="Prospectos recibidos" value={num(stat.crm)} icon={Users} tone="green" detail="BetterBroker" /><MetricCard label="Costo por lead" value={money(ratio(stat.spend, stat.meta), 2)} icon={BarChart3} tone="purple" detail="Meta · MXN" />
    </div>}
    {!tab && <div className="two-columns">
      <Panel className="fitted-panel"><SectionHeader title="Información de campaña" /><Details items={[
        { label: 'Cuenta publicitaria', value: accountName(item.accountId) }, { label: 'Página anunciante', value: pageName(item.pageId) },
        { label: 'Objetivo', value: item.objective }, { label: 'Presupuesto', value: money(item.budget) + ' MXN · ' + item.budgetType },
        { label: 'Destino', value: form ? <TextLink to={formRoot + '/' + form.id}>{destination}</TextLink> : landingView && item.destination !== 'WhatsApp' ? <TextLink to={landingView + '?campana=' + item.id}>{destination}</TextLink> : destination },
        { label: 'Sincronización', value: item.status === 'Borrador' ? 'Borrador local' : data.integration.connected ? timeLabel(data.integration.sync) : 'Conexión pausada' },
      ]} /><Button onClick={() => setManager(true)}><ExternalLink size={15} /> Abrir en Ads Manager</Button></Panel>
      <div className="stack">
        {property && <Panel className="fitted-panel"><SectionHeader title="Propiedad asociada" /><div className="entity-preview"><img src={property.images[0]} alt="" /><div><TextLink to={'/propiedades/' + property.id + '/marketing'}>{property.name}</TextLink><p>{property.ref} · {property.location}</p></div></div><ButtonLink to={'/propiedades/' + property.id}><Building2 size={15} /> Abrir propiedad</ButtonLink></Panel>}
        <Panel className="fitted-panel"><SectionHeader title="Estructura publicitaria" /><div className="flow-steps"><span><Megaphone size={15} /> Campaña</span><ArrowRight size={13} /><TextLink to={root + '/conjuntos'}>{sets.length} conjuntos</TextLink><ArrowRight size={13} /><TextLink to={root + '/anuncios'}>{ads.length} anuncios</TextLink></div><ButtonLink to={root + '/prospectos'}><Users size={15} /> Ver prospectos vinculados</ButtonLink></Panel>
      </div>
    </div>}
    {tab === 'conjuntos' && <Panel><div className="panel-heading"><SectionHeader title="Conjuntos de anuncios" description="Organización de anuncios y ubicaciones de entrega." /></div><Table headers={['Conjunto', 'Ubicación', 'Anuncios', 'Entrega']} empty={!sets.length}>
      {sets.map(set => <tr key={set.id}><td><div className="person"><span className="metric-icon blue"><Layers3 size={16} /></span><strong>{set.name}</strong></div></td><td>{set.placement}</td><td><TextLink to={root + '/anuncios?conjunto=' + set.id}>{ads.filter(ad => ad.setId === set.id).length} anuncios</TextLink></td><td><Switch label={'Entrega de ' + set.name} checked={set.active} onChange={value => toggleSet(set.id, value)} /></td></tr>)}
    </Table></Panel>}
    {tab === 'anuncios' && <AdList ads={ads} sets={sets} stats={stat} creative={item} onToggle={toggleAd} />}
    {tab === 'rendimiento' && <><div className="row-actions end"><DateRangeSelector range={range} onChange={setRange} /></div><StatTrend ids={[item.id]} range={range} compare /></>}
    {tab === 'prospectos' && <Panel><div className="panel-heading"><SectionHeader title="Prospectos vinculados" description="Muestra de registros con trazabilidad hacia esta campaña." /></div><Table headers={['Prospecto', 'Formulario', 'Recibido', 'Estado', '']} empty={!leads.length}>
      {leads.map(lead => <tr key={lead.id}><td><TextLink to={leadRoot + '?lead=' + lead.id}>{lead.name}</TextLink></td><td>{data.forms.find(record => record.id === lead.formId)?.name || '—'}</td><td>{dateLabel(lead.received, true)}</td><td><StatusBadge>{lead.recovery || lead.status}</StatusBadge></td><td>{lead.recovery === 'Recuperado' && <TextLink to={'/bandeja?lead=' + lead.id}>Abrir en bandeja</TextLink>}</td></tr>)}
    </Table></Panel>}
    {tab === 'configuracion' && <Panel className="fitted-panel"><SectionHeader title="Configuración de entrega"><ButtonLink to={root + '/editar'}><Pencil size={15} /> Editar configuración</ButtonLink></SectionHeader><Details items={[
      { label: 'Inicio', value: dateLabel(item.start, true) }, { label: 'Finalización', value: item.end ? dateLabel(item.end, true) : 'Sin fecha definida' },
      { label: 'País de entrega', value: item.country }, { label: 'Categoría especial', value: 'Vivienda' }, { label: 'Ubicaciones', value: item.placements.join(', ') },
    ]} /></Panel>}
    {manager && <Dialog title="Ads Manager · Demostración" onClose={() => setManager(false)}><Info>Vista externa simulada para la campaña {item.name}.</Info></Dialog>}
  </div>
}

function AdList({ ads, sets, stats, creative, onToggle }: {
  ads: ReturnType<typeof useStore>['data']['ads']; sets: ReturnType<typeof useStore>['data']['sets']; stats: ReturnType<typeof sumStats>; creative: Campaign; onToggle: (id: string, value: boolean) => void
}) {
  const [params, setParams] = useSearchParams()
  const selection = params.get('conjunto') || ''
  const rows = ads.filter(ad => !selection || ad.setId === selection)
  const [preview, setPreview] = useState<(typeof ads)[number]>()
  return <Panel><div className="panel-heading"><SectionHeader title="Anuncios" description="Creatividades, métricas individuales y estado de entrega."><Select aria-label="Conjunto" value={selection} onChange={event => setParams(event.target.value ? { conjunto: event.target.value } : {})}><option value="">Todos los conjuntos</option><Options items={sets} /></Select></SectionHeader></div>
    <Table headers={['Anuncio', 'Conjunto', 'Impresiones', 'Clics', 'CTR', 'Entrega']} empty={!rows.length}>{rows.map(ad => {
      const index = ads.indexOf(ad)
      const portion = (value: number) => Math.round(value * (index + 1) / ads.length) - Math.round(value * index / ads.length)
      return <tr key={ad.id}><td><button className="table-creative" onClick={() => setPreview(ad)}>{ad.image && <img src={ad.image} alt="" />}<strong>{ad.name}</strong></button></td><td>{sets.find(set => set.id === ad.setId)?.name}</td><td>{num(portion(stats.impressions))}</td><td>{num(portion(stats.clicks))}</td><td>{pct(ratio(portion(stats.clicks), portion(stats.impressions)))}</td><td><Switch label={'Entrega de ' + ad.name} checked={ad.active} onChange={value => onToggle(ad.id, value)} /></td></tr>
    })}</Table>
    {preview && <Dialog title={preview.name} onClose={() => setPreview(undefined)} drawer><div className="ad-preview">{preview.image && <img src={preview.image} alt="" />}<div><h3>{creative.title}</h3><p>{creative.text}</p><StatusBadge dot={false}>{creative.cta}</StatusBadge></div></div></Dialog>}
  </Panel>
}
