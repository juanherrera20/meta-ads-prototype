import { ArrowLeft, ArrowRight, Bath, BedDouble, Building2, Camera, ChevronLeft, ChevronRight, CircleDollarSign, ExternalLink, Globe2, LayoutTemplate, MapPin, Megaphone, Plus, Ruler, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar, Button, ButtonLink, Details, EmptyState, MetricCard, Options, PageHeader, Panel, SearchInput, SectionHeader, Select, StatusBadge, Table, Tabs, TextLink, matches } from '../components/ui'
import { employeeName, findProperty, properties, propertyUrl } from '../data/mock'
import { dateLabel, filterStats, inInbox, isVisit, money, num, ratio, sumStats } from '../data/metrics'
import { useStore } from '../data/store'
import { CampaignTable } from './Campaigns'
import { campaignRoot } from './MetaOverview'
import { newCampaignLink } from './Wizard'

export function Properties() {
  const { data } = useStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const records = properties.filter(item => matches(query, item.ref, item.name, item.location) && (!filter || item.status === filter))
  return <div className="page"><PageHeader title="Propiedades" description="Consulta fichas, landings y actividad de marketing de tu cartera." />
    <Panel className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Buscar nombre, ubicación o referencia…" /><Select aria-label="Estado de la propiedad" value={filter} onChange={event => setFilter(event.target.value)}><option value="">Todos los estados</option><Options items={['En venta', 'En renta', 'Reservada']} /></Select><span className="toolbar-count">{records.length} propiedades</span></Panel>
    <div className="property-grid">{records.map(item => {
      const landing = data.landings.find(record => record.propertyId === item.id)
      const campaigns = data.campaigns.filter(record => record.propertyId === item.id).length
      return <Panel className="property-card" key={item.id}>
        <Link to={'/propiedades/' + item.id} className="property-photo"><img src={item.images[0]} alt={item.name} /><StatusBadge>{item.status}</StatusBadge></Link>
        <div className="property-card-body"><span className="meta-ref">{item.ref} · {item.kind}</span><h2><TextLink to={'/propiedades/' + item.id}>{item.name}</TextLink></h2><p><MapPin size={14} />{item.location}</p><strong className="property-price">{money(item.price)} <small>MXN{item.status === 'En renta' ? '/mes' : ''}</small></strong>
          <div className="property-features"><span><BedDouble size={15} />{item.beds}</span><span><Bath size={15} />{item.baths}</span><span><Ruler size={15} />{item.area} m²</span></div>
        </div>
        <div className="property-card-footer"><span>{landing?.published ? 'Landing publicada' : 'Ficha pública'} · {campaigns} {campaigns === 1 ? 'campaña' : 'campañas'}</span><TextLink to={'/propiedades/' + item.id + '/marketing'}>Marketing <ArrowRight size={14} /></TextLink></div>
      </Panel>
    })}</div>
    {!records.length && <Panel><EmptyState /></Panel>}
  </div>
}

export function PropertyDetail({ marketing = false }: { marketing?: boolean }) {
  const { propertyId } = useParams()
  const { data } = useStore()
  const [image, setImage] = useState(0)
  const property = findProperty(propertyId)
  if (!property) return <div className="page"><EmptyState title="Propiedad no disponible" description="Selecciona otra propiedad de la oficina."><ButtonLink to="/propiedades">Volver a propiedades</ButtonLink></EmptyState></div>
  const root = '/propiedades/' + property.id
  const publicView = '/vista/' + property.id
  const studio = '/marketing/landings/studio/' + property.id + '?volver=' + encodeURIComponent(root + '/marketing')
  const campaign = newCampaignLink(property.id)
  const landing = data.landings.find(item => item.propertyId === property.id)
  const campaigns = data.campaigns.filter(item => item.propertyId === property.id)
  const leads = data.prospects.filter(item => item.propertyId === property.id && inInbox(item))
  const stats = sumStats(filterStats(campaigns.map(item => item.id), undefined, data.prospects))
  const visits = Math.max(stats.visits, leads.filter(isVisit).length)
  const prospects = stats.crm + leads.filter(lead => !lead.campaignId).length
  return <div className="page">
    <Link to="/propiedades" className="back-link"><ArrowLeft size={15} /> Volver a propiedades</Link>
    <PageHeader title={property.name} description={property.ref + ' · ' + property.location}><StatusBadge>{property.status}</StatusBadge><ButtonLink to={publicView}><ExternalLink size={15} /> Ver ficha pública</ButtonLink><ButtonLink to={campaign} kind="primary"><Plus size={16} /> Crear campaña</ButtonLink></PageHeader>
    <Tabs items={[{ label: 'Detalle de propiedad', to: root, end: true }, { label: 'Marketing', to: root + '/marketing' }]} />
    {!marketing && <div className="property-detail-grid">
      <Panel className="gallery"><div className="gallery-hero"><img src={property.images[image] || property.images[0]} alt={property.name} />{property.images.length > 1 && <div><Button aria-label="Foto anterior" onClick={() => setImage((image + property.images.length - 1) % property.images.length)}><ChevronLeft size={20} /></Button><Button aria-label="Foto siguiente" onClick={() => setImage((image + 1) % property.images.length)}><ChevronRight size={20} /></Button></div>}<span><Camera size={14} /> {image + 1} / {property.images.length}</span></div><div className="image-options">{property.images.map((src, i) => <button type="button" key={src} aria-label={'Ver fotografía ' + (i + 1)} aria-pressed={i === image} onClick={() => setImage(i)}><img src={src} alt="" /></button>)}</div></Panel>
      <Panel className="fitted-panel property-overview"><SectionHeader title="Ficha de la propiedad" /><strong className="property-price large">{money(property.price)} <small>MXN</small></strong><p className="muted">{property.kind} · {property.location}</p><div className="property-features"><span><BedDouble size={17} />{property.beds} rec.</span><span><Bath size={17} />{property.baths} baños</span><span><Ruler size={17} />{property.area} m²</span></div>
        <Details items={[{ label: 'Referencia', value: property.ref }, { label: 'Estado comercial', value: <StatusBadge>{property.status}</StatusBadge> }, { label: 'Agente responsable', value: <span className="person"><Avatar employee={property.employee} small />{employeeName(property.employee)}</span> }, { label: 'URL pública', value: <TextLink to={publicView}>{propertyUrl(property.id)}</TextLink> }]} />
        <ButtonLink to={root + '/marketing'}><Megaphone size={16} /> Ver marketing <ArrowRight size={15} /></ButtonLink>
      </Panel>
    </div>}
    {marketing && <>
      <div className="metric-grid four"><MetricCard label="Campañas asociadas" value={num(campaigns.length)} icon={Megaphone} detail={campaigns.filter(item => item.status === 'Activa').length + ' activas'} /><MetricCard label="Inversión acumulada" value={money(stats.spend)} icon={Wallet} tone="blue" detail="Meta · MXN" /><MetricCard label="Prospectos recibidos" value={num(prospects)} icon={Users} tone="green" detail={visits + ' visitas agendadas'} /><MetricCard label="Costo por prospecto" value={money(ratio(stats.spend, stats.crm), 2)} icon={CircleDollarSign} tone="purple" detail="CRM con atribución · MXN" /></div>
      <div className="two-columns">
        <Panel className="fitted-panel"><SectionHeader title="Destino público" description="La landing personaliza la URL pública de la propiedad." /><Details items={[
          { label: 'Estado de la landing', value: <StatusBadge>{landing?.published ? 'Publicada' : landing ? 'Borrador' : 'Sin personalizar'}</StatusBadge> },
          { label: 'URL pública', value: <TextLink to={publicView}>{propertyUrl(property.id)}</TextLink> },
          { label: 'Estado comercial', value: property.status },
        ]} /><div className="row-actions"><ButtonLink to={studio} kind="primary"><LayoutTemplate size={16} />{landing ? 'Editar en Studio' : 'Crear landing en Studio'}</ButtonLink><ButtonLink to={publicView}><ExternalLink size={15} /> Ver ficha pública</ButtonLink></div></Panel>
        <Panel className="fitted-panel"><SectionHeader title="Recorrido de captación" description="Relaciones de marketing y seguimiento de esta propiedad." /><div className="flow-steps"><span><Building2 size={15} /> Propiedad</span><ArrowRight size={13} /><TextLink to={publicView}><Globe2 size={15} /> URL / landing</TextLink><ArrowRight size={13} /><TextLink to={campaignRoot + '?propiedad=' + property.id}>Campaña y anuncio</TextLink><ArrowRight size={13} /><TextLink to={'/bandeja?propiedad=' + property.id}>Prospecto</TextLink><ArrowRight size={13} /><TextLink to={'/seguimiento?propiedad=' + property.id}>Seguimiento</TextLink></div><div className="row-actions"><ButtonLink to={campaignRoot + '?propiedad=' + property.id}><Megaphone size={15} /> Ver campañas</ButtonLink><ButtonLink to={'/bandeja?propiedad=' + property.id}><Users size={15} /> Ver prospectos</ButtonLink></div></Panel>
      </div>
      <Panel><div className="panel-heading"><SectionHeader title="Historial de campañas" description="Campañas y resultados asociados a esta propiedad."><ButtonLink to={campaign} kind="primary"><Plus size={16} /> Crear campaña</ButtonLink></SectionHeader></div><CampaignTable campaigns={campaigns} compact /></Panel>
      <Panel><div className="panel-heading"><SectionHeader title="Prospectos asociados" description="Registros de ejemplo disponibles en la bandeja general." /></div><Table headers={['Prospecto', 'Origen', 'Recibido', 'Responsable', 'Estado', '']} empty={!leads.length}>{leads.map(lead => <tr key={lead.id}><td><strong>{lead.name}</strong></td><td>{lead.channel}</td><td>{dateLabel(lead.received, true)}</td><td>{employeeName(lead.employee)}</td><td><StatusBadge>{lead.status}</StatusBadge></td><td><TextLink to={'/bandeja?lead=' + lead.id}>Abrir en bandeja <ArrowRight size={14} /></TextLink></td></tr>)}</Table></Panel>
    </>}
  </div>
}
