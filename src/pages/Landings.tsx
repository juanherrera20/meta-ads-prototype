import { ArrowLeft, ArrowRight, Copy, ExternalLink, Eye, Globe2, LayoutTemplate, Plus, Rocket } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, ButtonLink, Dialog, EmptyState, Field, Info, Input, MetricCard, Options, PageHeader, Panel, SearchInput, SectionHeader, Segmented, Select, StatusBadge, Table, TextLink, matches } from '../components/ui'
import { demoDay, findProperty, landingUrl, office, photo, properties, propertyUrl } from '../data/mock'
import { filterStats, money, num, pct, ratio, sumStats } from '../data/metrics'
import { newId, useStore } from '../data/store'
import type { Landing, Property, Prospect } from '../types'
import { campaignRoot, wizardRoot } from './MetaOverview'

const landingRoot = '/marketing/landings'
const templates = ['Galería editorial', 'Clásica', 'Esencial']
function studioLink(item: Landing) {
  return landingRoot + '/studio/' + (item.type === 'Oficina' ? 'oficina' : item.propertyId)
}
function previewLink(item: Landing) {
  return '/vista/' + (item.type === 'Oficina' ? 'oficina' : item.propertyId)
}

export function Landings() {
  const { data, notify } = useStore()
  const navigate = useNavigate()
  const [type, setType] = useState('Todas')
  const [publication, setPublication] = useState('')
  const [query, setQuery] = useState('')
  const [create, setCreate] = useState(false)
  const [newType, setNewType] = useState('Propiedad')
  const [propertyId, setPropertyId] = useState('')
  const [active, setActive] = useState<Landing>()
  const [copyUrl, setCopyUrl] = useState('')
  const linked = (item: Landing) => data.campaigns.filter(campaign => campaign.landingId === item.id || (item.type === 'Propiedad' && campaign.propertyId === item.propertyId && campaign.destination === 'Landing personalizada' && !campaign.landingId))
  const records = data.landings.filter(item => (type === 'Todas' || type === item.type) && (!publication || (publication === 'Publicadas') === item.published) && matches(query, item.name, findProperty(item.propertyId)?.ref, landingUrl(item)))
  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); notify('URL copiada.') }
    catch { setCopyUrl(url) }
  }
  return <div className="page"><PageHeader title="Landings" description="Gestiona las páginas públicas de propiedades y de la oficina."><Button kind="primary" onClick={() => setCreate(true)}><Plus size={16} /> Crear landing</Button></PageHeader>
    <div className="metric-grid three"><MetricCard label="Landings publicadas" value={data.landings.filter(item => item.published).length} icon={Globe2} /><MetricCard label="Visitas registradas" value={num(data.landings.reduce((sum, item) => sum + item.visits, 0))} icon={Eye} tone="blue" /><MetricCard label="Conversiones de landing" value={num(data.landings.reduce((sum, item) => sum + item.conversions, 0))} icon={Rocket} tone="green" /></div>
    <Panel><div className="toolbar"><Segmented items={['Todas', 'Propiedad', 'Oficina']} value={type} set={setType} /><SearchInput value={query} onChange={setQuery} placeholder="Buscar landing…" /><Select aria-label="Estado de publicación" value={publication} onChange={event => setPublication(event.target.value)}><option value="">Todos los estados</option><Options items={['Publicadas', 'Borradores']} /></Select><span className="toolbar-count">{records.length} landings</span></div>
      <Table headers={['Landing y URL', 'Asociación', 'Estado', 'Campañas', 'Visitas', 'Conversiones', 'Acciones']} empty={!records.length}>{records.map(item =>
        <tr key={item.id}><td><TextLink to={studioLink(item)}>{item.name}</TextLink><small className="cell-detail url-compact">{landingUrl(item)}</small></td><td>{item.type === 'Oficina' ? office : <TextLink to={'/propiedades/' + item.propertyId + '/marketing'}>{findProperty(item.propertyId)?.ref}</TextLink>}</td><td><StatusBadge>{item.published ? 'Publicada' : 'Borrador'}</StatusBadge></td>
          <td>{linked(item).length}</td><td>{num(item.visits)}</td><td>{num(item.conversions)}</td><td><div className="row-actions">
            <ButtonLink to={studioLink(item)}><LayoutTemplate size={14} /> Studio</ButtonLink><ButtonLink to={previewLink(item)} className="icon-btn"><ExternalLink size={15} /><span className="sr-only">Ver landing {item.name}</span></ButtonLink><Button className="icon-btn" aria-label="Copiar URL" title="Copiar URL" onClick={() => void copy(landingUrl(item))}><Copy size={15} /></Button>
            <ButtonLink to={wizardRoot + '?landing=' + item.id}><Plus size={15} /> Campaña</ButtonLink><Button onClick={() => setActive(item)}>Rendimiento</Button>
          </div></td></tr>)}</Table>
    </Panel>
    {create && <Dialog title="Crear landing en Studio" onClose={() => setCreate(false)}><div className="stack"><Field label="Tipo de landing"><Select value={newType} onChange={event => setNewType(event.target.value)}><Options items={['Propiedad', 'Oficina']} /></Select></Field>
      {newType === 'Propiedad' && <Field label="Propiedad asociada"><Select value={propertyId} onChange={event => setPropertyId(event.target.value)}><option value="">Seleccionar propiedad</option><Options items={properties} /></Select></Field>}<Info>Studio usa la URL de la entidad seleccionada. Si ya existe una landing, se abrirá para editarla.</Info><Button kind="primary" disabled={newType === 'Propiedad' && !propertyId} onClick={() => navigate(landingRoot + '/studio/' + (newType === 'Oficina' ? 'oficina' : propertyId))}>Abrir Studio <ArrowRight size={16} /></Button></div></Dialog>}
    {active && <Dialog title={'Rendimiento · ' + active.name} drawer onClose={() => setActive(undefined)}><div className="stack">
      <div className="metric-grid three"><MetricCard label="Visitas" value={num(active.visits)} /><MetricCard label="Conversiones" value={num(active.conversions)} /><MetricCard label="Tasa de conversión" value={pct(ratio(active.conversions, active.visits))} /></div>
      <SectionHeader title="Campañas relacionadas" />{linked(active).map(item => <div className="simple-row" key={item.id}><TextLink to={campaignRoot + '/' + item.id + '/rendimiento'}>{item.name}</TextLink><strong>{money(sumStats(filterStats([item.id], undefined, data.prospects)).spend)}</strong></div>)}
      {!linked(active).length && <EmptyState title="Aún sin campañas vinculadas" description="Crea una campaña desde esta landing para ver la relación." />}
    </div></Dialog>}
    {copyUrl && <Dialog title="Copiar URL de landing" onClose={() => setCopyUrl('')}><Field label="URL pública"><Input readOnly value={copyUrl} onFocus={event => event.currentTarget.select()} /></Field></Dialog>}
  </div>
}

export function Studio() {
  const { propertyId = '' } = useParams()
  const { data, setData, notify } = useStore()
  const [params] = useSearchParams()
  const property = findProperty(propertyId)
  const isOffice = propertyId === 'oficina'
  const item = data.landings.find(landing => isOffice ? landing.type === 'Oficina' : landing.type === 'Propiedad' && landing.propertyId === propertyId)
  const [template, setTemplate] = useState(item?.template || templates[0])
  const [name, setName] = useState(item?.name || property?.name || office)
  const [view, setView] = useState('Escritorio')
  const [id] = useState(item?.id ?? newId('landing'))
  const returnPath = params.get('volver')
  const back = returnPath && /^\/(propiedades|marketing)\//.test(returnPath) ? returnPath : landingRoot
  const record: Landing = { id, propertyId: isOffice ? '' : propertyId, name, published: item?.published || false, type: isOffice ? 'Oficina' : 'Propiedad', template, visits: item?.visits || 0, conversions: item?.conversions || 0 }
  const save = (publish: boolean) => {
    const saved = { ...record, published: publish || record.published }
    setData(previous => ({ ...previous, landings: previous.landings.some(landing => landing.id === id) ? previous.landings.map(landing => landing.id === id ? saved : landing) : [...previous.landings, saved] }))
    notify(publish ? 'Landing publicada en la URL de demostración.' : 'Cambios de Studio guardados.')
  }
  if (!property && !isOffice) return <div className="page"><EmptyState title="Propiedad no disponible" description="Selecciona una propiedad para abrir Studio."><ButtonLink to={landingRoot}>Volver a landings</ButtonLink></EmptyState></div>
  return <div className="page"><Link className="back-link" to={back}><ArrowLeft size={15} /> Volver</Link>
    <PageHeader title="Studio de landings" description="Configura y previsualiza la página pública de demostración."><Button disabled={!name.trim()} onClick={() => save(false)}>Guardar cambios</Button><Button kind="primary" disabled={!name.trim()} onClick={() => save(true)}><Rocket size={16} /> Publicar landing</Button></PageHeader>
    <div className="studio-grid">
      <Panel className="fitted-panel studio-settings"><SectionHeader title="Configuración" /><Field label="Nombre"><Input value={name} onChange={event => setName(event.target.value)} /></Field><Field label="Plantilla"><Select value={template} onChange={event => setTemplate(event.target.value)}><Options items={templates} /></Select></Field><div className="studio-status"><StatusBadge>{record.published ? 'Publicada' : 'Borrador'}</StatusBadge><small>URL pública</small><TextLink to={previewLink(record)}>{landingUrl(record)}</TextLink></div>
      {record.published && <ButtonLink to={wizardRoot + '?landing=' + record.id}><Plus size={16} /> Crear campaña con esta landing</ButtonLink>}</Panel>
      <Panel className="studio-preview"><div className="panel-heading"><SectionHeader title="Vista previa"><Segmented items={['Escritorio', 'Móvil']} value={view} set={setView} /></SectionHeader></div><div className={'studio-canvas ' + (view === 'Móvil' ? 'mobile' : '')}><LandingVisual item={record} property={property} /></div></Panel>
    </div>
  </div>
}

function LandingVisual({ item, property }: { item: Landing; property?: Property }) {
  return <div className={'landing-visual ' + (item.template === 'Esencial' ? 'essential' : item.template === 'Clásica' ? 'classic' : 'editorial')}>
    <div className="landing-visual-header"><strong>{office}</strong><small>{property?.ref || 'Ciudad de México'}</small></div>
    <div className="landing-visual-photo"><img src={property?.images[0] || photo('masaryk-terraza')} alt={item.name} /></div>
    <div className="landing-visual-copy"><small>{property?.location || 'Inmobiliaria en Ciudad de México'}</small><h2>{item.name}</h2>{property && <p>{property.area} m² · {property.beds} recámaras · {money(property.price)} MXN</p>}</div>
  </div>
}
export function PublicPreview() {
  const { propertyId = '' } = useParams()
  const { data, setData, notify } = useStore()
  const [params] = useSearchParams()
  const property = findProperty(propertyId)
  const record = data.landings.find(item => (propertyId === 'oficina' ? item.type === 'Oficina' : item.propertyId === propertyId) && item.published)
  const [open, setOpen] = useState(false)
  const [leadId, setLeadId] = useState('')
  if (!record && !property) return <div className="page"><EmptyState title="Vista pública sin publicar" description="Puedes publicar la página desde Studio."><ButtonLink to={landingRoot}>Volver a Landings</ButtonLink></EmptyState></div>
  const display: Landing = record ?? { id: 'public', name: property!.name, propertyId, type: 'Propiedad', template: 'Clásica', published: false, visits: 0, conversions: 0 }
  const campaign = data.campaigns.find(item => item.id === params.get('campana') && (item.propertyId === propertyId || (record?.type === 'Oficina' && item.landingId === record.id)))
  const submit = (values: FormData) => {
    const name = String(values.get('name') || '').trim()
    if (!name) return
    const lead: Prospect = {
      id: newId('demo'), name, email: String(values.get('email') || ''), phone: '+52 55 0000 0200',
      channel: record ? 'Landings' : 'Página web', propertyId: property?.id || campaign?.propertyId || '', employee: property?.employee || '',
      status: 'Nuevo', priority: false, received: demoDay + 'T21:00:00Z', campaignId: campaign?.id, answers: [],
      notes: [], activity: [record ? 'Prospecto recibido desde la landing de demostración' : 'Prospecto recibido desde la ficha de demostración'],
    }
    setData(previous => ({
      ...previous,
      prospects: [lead, ...previous.prospects],
      landings: previous.landings.map(item => item.id === record?.id ? { ...item, visits: item.visits + 1, conversions: item.conversions + 1 } : item),
    }))
    setLeadId(lead.id)
    notify('Solicitud incorporada a la bandeja.')
  }
  return <div className="page"><Link to={property ? '/propiedades/' + property.id + '/marketing' : landingRoot} className="back-link"><ArrowLeft size={15} /> Volver</Link>
    <PageHeader title={record ? 'Landing pública' : 'Ficha pública'} description={property ? propertyUrl(property.id) : landingUrl(display)}><Button kind="primary" onClick={() => { setLeadId(''); setOpen(true) }}>Solicitar información</Button></PageHeader>
    <Panel className="public-preview"><LandingVisual item={display} property={property} /></Panel>
    {open && <Dialog title="Solicitud de demostración" onClose={() => setOpen(false)}>{leadId ? <div className="stack"><Info tone="green">Solicitud de demostración recibida.</Info><ButtonLink to={'/bandeja?lead=' + leadId} kind="primary">Ver en bandeja <ArrowRight size={15} /></ButtonLink></div> : <form className="stack" onSubmit={event => { event.preventDefault(); submit(new FormData(event.currentTarget)) }}><Field label="Nombre"><Input name="name" required placeholder="Nombre de ejemplo" /></Field><Field label="Correo electrónico"><Input name="email" type="email" required placeholder="nombre@example.com" /></Field><Button type="submit" kind="primary">Simular envío</Button></form>}</Dialog>}
  </div>
}
