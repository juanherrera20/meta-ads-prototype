import { Archive, ArrowRight, CalendarDays, CheckCircle2, Clock3, Contact, Inbox as InboxIcon, Mail, MessageCircle, Phone, RefreshCw, Send, ShieldAlert, Star, UserCheck, UserRound} from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar, Button, ButtonLink, Details, Dialog, EmployeeSelector, Field, Info, Input, MetricCard, Options, PageHeader, Panel, SearchInput, SectionHeader, Segmented, Select, StatusBadge, Table, TextLink, matches } from '../components/ui'
import { channels, commercialStatuses, demoDay, employeeName, employees, findProperty, pageName, pages, properties, shiftDay } from '../data/mock'
import { currentStamp, dateLabel, inInbox, timeLabel } from '../data/metrics'
import { useStore } from '../data/store'
import type { CommercialStatus, Prospect } from '../types'
import { campaignRoot, formRoot, leadRoot } from './MetaOverview'

const recovered = ['Recuperado', 'Pendiente', 'Error']
function Source({ lead }: { lead: Prospect }) {
  return <StatusBadge dot={false} tone={lead.channel === 'Meta Ads' ? 'blue' : lead.channel === 'WhatsApp' ? 'green' : 'gray'}>{lead.channel}</StatusBadge>
}
function References({ lead }: { lead: Prospect }) {
  const { data } = useStore()
  const form = data.forms.find(item => item.id === lead.formId)
  const campaign = data.campaigns.find(item => item.id === lead.campaignId)
  const property = findProperty(lead.propertyId)
  const ad = data.ads.find(item => item.id === lead.adId)
  return <Details items={[
    { label: 'Canal de captación', value: <Source lead={lead} /> },
    ...(lead.pageId ? [{ label: 'Página de origen', value: pageName(lead.pageId) }] : []),
    { label: 'Formulario', value: form ? <TextLink to={formRoot + '/' + form.id}>{form.name}</TextLink> : '—' },
    { label: 'Campaña', value: campaign ? <TextLink to={campaignRoot + '/' + campaign.id}>{campaign.name}</TextLink> : 'Sin atribución disponible' },
    ...(lead.channel === 'Meta Ads' ? [{ label: 'Anuncio', value: ad ? <TextLink to={campaignRoot + '/' + ad.campaignId + '/anuncios'}>{ad.name}</TextLink> : 'Sin atribución disponible' }] : []),
    { label: 'Propiedad', value: property ? <TextLink to={'/propiedades/' + property.id + '/marketing'}>{property.name}</TextLink> : '—' },
  ]} />
}
function Answers({ lead }: { lead: Prospect }) {
  return <div className="drawer-section"><SectionHeader title="Respuestas del formulario" />{lead.answers.length ? <Details items={lead.answers.map(([label, value], index) => ({ label: (index + 1) + '. ' + label, value }))} /> : <p className="muted">Sin respuestas disponibles para este registro.</p>}</div>
}
function Assignment({ lead }: { lead: Prospect }) {
  const { updateProspect, notify } = useStore()
  return <Field label="Empleado responsable"><EmployeeSelector value={lead.employee} onChange={employee => {
    updateProspect(lead.id, { employee }, employee ? 'Asignado a ' + employeeName(employee) : 'Prospecto devuelto a bandeja de oficina')
    notify(employee ? 'Prospecto asignado a ' + employeeName(employee) + '.' : 'Prospecto sin asignar.')
  }} /></Field>
}
function Profile({ lead }: { lead: Prospect }) {
  return <div className="drawer-identity"><Avatar name={lead.name} /><div><h3>{lead.name}</h3><p>{lead.email}</p><p>{lead.phone}</p></div><Source lead={lead} /></div>
}
function openParam(params: URLSearchParams, name: string, value?: string) {
  const next = new URLSearchParams(params)
  if (value) next.set(name, value)
  else next.delete(name)
  return next
}

export function MetaLeads() {
  const { data, updateProspect, notify, sync } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState('')
  const [state, setState] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const formId = params.get('formulario') || ''
  const leads = data.prospects.filter(lead => lead.channel === 'Meta Ads')
  const selected = leads.find(lead => lead.id === params.get('lead'))
  const forms = data.forms.filter(form => !page || form.pageId === page)
  const visible = leads.filter(lead => matches(query, lead.name, lead.email, findProperty(lead.propertyId)?.name) &&
    (!page || lead.pageId === page) && (!state || lead.recovery === state) && (!formId || lead.formId === formId) &&
    (!from || lead.received.slice(0, 10) >= from) && (!to || lead.received.slice(0, 10) <= to))
  const stats = [
    { label: 'Leads recibidos', value: leads.length, icon: InboxIcon, tone: 'rose' },
    { label: 'Recuperados', value: leads.filter(lead => lead.recovery === 'Recuperado').length, icon: CheckCircle2, tone: 'green' },
    { label: 'Pendientes', value: leads.filter(lead => lead.recovery === 'Pendiente').length, icon: Clock3, tone: 'amber' },
    { label: 'Asignados', value: leads.filter(lead => lead.employee).length, icon: UserCheck, tone: 'blue' },
    { label: 'Sin asignar', value: leads.filter(lead => !lead.employee).length, icon: UserRound, tone: 'purple' },
    { label: 'Errores', value: leads.filter(lead => lead.recovery === 'Error').length, icon: ShieldAlert, tone: 'rose' },
  ]
  const retry = (lead: Prospect) => {
    const form = data.forms.find(item => item.id === lead.formId)
    const answers: Prospect['answers'] = form?.questions.map(question => [question, 'Respuesta simulada recuperada']) ?? []
    updateProspect(lead.id, { recovery: 'Recuperado', recoveredAt: currentStamp(), answers, employee: lead.employee || (form?.destination === 'Empleado específico' ? form.employee : '') }, 'Respuestas recuperadas mediante reintento')
    notify('Lead recuperado e incorporado al CRM.')
  }
  return <div className="stack">
    <SectionHeader title="Leads de Meta" description="Supervisa recuperación, incorporación y trazabilidad de los formularios."><Button onClick={sync}><RefreshCw size={15} /> Actualizar recepción</Button><ButtonLink to="/bandeja"><InboxIcon size={16} /> Abrir bandeja general</ButtonLink></SectionHeader>
    <div className="metric-grid six">{stats.map(item => <MetricCard key={item.label} {...item} />)}</div>
    <Panel><div className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Buscar lead…" />
      <Select value={page} aria-label="Página" onChange={event => { setPage(event.target.value); setParams(openParam(params, 'formulario')) }}><option value="">Todas las páginas</option><Options items={pages} /></Select>
      <Select value={formId} aria-label="Formulario" onChange={event => setParams(openParam(params, 'formulario', event.target.value))}><option value="">Todos los formularios</option><Options items={forms} /></Select>
      <Select value={state} aria-label="Estado de recuperación" onChange={event => setState(event.target.value)}><option value="">Toda recuperación</option><Options items={recovered} /></Select>
      <div className="inline-dates"><Input aria-label="Recibidos desde" type="date" value={from} max={to || undefined} onChange={event => setFrom(event.target.value)} /><Input aria-label="Recibidos hasta" type="date" min={from || undefined} value={to} onChange={event => setTo(event.target.value)} /></div>
    </div><Table headers={['Lead', 'Formulario y página', 'Campaña / propiedad', 'Recepción', 'Responsable', 'Recuperación', 'CRM', '']} empty={!visible.length}>
      {visible.map(lead => <tr key={lead.id}><td><button className="text-link" onClick={() => setParams(openParam(params, 'lead', lead.id))}>{lead.name}</button><small className="cell-detail">{lead.email}</small></td>
        <td><TextLink to={formRoot + '/' + lead.formId}>{data.forms.find(item => item.id === lead.formId)?.name || '—'}</TextLink><small className="cell-detail">{pageName(lead.pageId)}</small></td>
        <td>{data.campaigns.find(item => item.id === lead.campaignId)?.name || '—'}<small className="cell-detail">{findProperty(lead.propertyId)?.name || 'Sin propiedad'}</small></td><td>{timeLabel(lead.received)}</td><td>{employeeName(lead.employee)}</td><td><StatusBadge>{lead.recovery || 'Pendiente'}</StatusBadge></td><td><StatusBadge>{inInbox(lead) ? 'Incorporado' : 'Pendiente'}</StatusBadge></td><td><Button onClick={() => setParams(openParam(params, 'lead', lead.id))}>Ver respuestas</Button></td></tr>)}
    </Table></Panel>
    {selected && <Dialog drawer title="Trazabilidad del lead" onClose={() => setParams(openParam(params, 'lead'))}>
      <div className="stack"><Profile lead={selected} /><div className="row-actions"><StatusBadge>{selected.recovery || 'Pendiente'}</StatusBadge><StatusBadge>{inInbox(selected) ? 'Incorporado' : 'Pendiente'}</StatusBadge></div>
        <Assignment lead={selected} /><Answers lead={selected} /><div className="drawer-section"><SectionHeader title="Origen y atribución" /><References lead={selected} /></div>
        <div className="drawer-section"><SectionHeader title="Registro de recepción" /><Details items={[
          { label: 'Envío en Meta', value: timeLabel(selected.submitted) }, { label: 'Primer ingreso', value: timeLabel(selected.received) },
          { label: 'Recuperación de respuestas', value: timeLabel(selected.recoveredAt) }, { label: 'Vía de recepción', value: selected.origin || '—' },
          { label: 'Referencia en el CRM', value: inInbox(selected) ? selected.id : 'Pendiente de incorporación' },
        ]} /></div>
        {inInbox(selected) ? <ButtonLink to={'/bandeja?lead=' + selected.id} kind="primary"><InboxIcon size={16} /> Ver prospecto en bandeja de entrada <ArrowRight size={15} /></ButtonLink> : <Button kind="primary" onClick={() => retry(selected)}><RefreshCw size={15} /> Reintentar recuperación</Button>}
      </div>
    </Dialog>}
  </div>
}

type InboxMode = 'inbox' | 'follow' | 'messages' | 'contacts'
const inboxModes = {
  inbox: { title: 'Bandeja de entrada', subtitle: 'Gestiona los prospectos de todos tus canales desde un solo lugar.' },
  follow: { title: 'Seguimiento', subtitle: 'Consulta prospectos en seguimiento, calificados y con visitas agendadas.' },
  messages: { title: 'Mensajes', subtitle: 'Abre conversaciones de WhatsApp de demostración.' },
  contacts: { title: 'Contactos', subtitle: 'Consulta la información y el origen de los prospectos de la oficina.' },
}

export function Inbox({ mode = 'inbox' }: { mode?: InboxMode }) {
  const { data, updateProspect, notify } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [view, setView] = useState('Todos')
  const [status, setStatus] = useState('')
  const [employee, setEmployee] = useState('')
  const [channel, setChannel] = useState('')
  const [action, setAction] = useState<{ lead: Prospect; mode: 'whatsapp' | 'visit' | 'archive' }>()
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  const [visit, setVisit] = useState('')
  const property = params.get('propiedad') || ''
  const prototype = inboxModes[mode]
  const leads = data.prospects.filter(inInbox)
  const selected = leads.find(lead => lead.id === params.get('lead'))
  const [note, setNote] = useState('')
  const list = leads.filter(lead =>
    (mode !== 'follow' || ['En seguimiento', 'Calificado', 'Visita agendada', 'Operación cerrada'].includes(lead.status)) &&
    (mode !== 'messages' || lead.channel === 'WhatsApp' || lead.activity.some(item => item.includes('WhatsApp'))) &&
    matches(query, lead.name, lead.email, lead.phone, findProperty(lead.propertyId)?.name) &&
    (view !== 'Recientes' || lead.received >= shiftDay(demoDay, -3)) && (view !== 'No contactados' || lead.status === 'Nuevo') &&
    (!status ? lead.status !== 'Archivado' : lead.status === status) && (!employee || (employee === 'unassigned' ? !lead.employee : lead.employee === employee)) &&
    (!channel || lead.channel === channel) && (!property || property === lead.propertyId),
  ).sort((a, b) => b.received.localeCompare(a.received))
  const updateStatus = (lead: Prospect, next: CommercialStatus) => {
    updateProspect(lead.id, { status: next }, 'Estado comercial actualizado a ' + next)
    notify('Estado comercial actualizado.')
  }
  const openAction = (lead: Prospect, name: NonNullable<typeof action>['mode']) => {
    setAction({ lead, mode: name }); setVisit(lead.visit || ''); setMessages([]); setMessage('')
  }
  const leadDrawer = (id: string) => { setNote(''); setParams(openParam(params, 'lead', id)) }
  return <div className="page">
    <PageHeader title={prototype.title} description={prototype.subtitle}>{mode === 'inbox' && <ButtonLink to={leadRoot}>Supervisar leads de Meta <ArrowRight size={16} /></ButtonLink>}</PageHeader>
    <Panel><div className="toolbar inbox-toolbar"><Segmented items={['Todos', 'Recientes', 'No contactados']} value={view} set={setView} /><SearchInput value={query} onChange={setQuery} placeholder="Buscar prospecto…" /><span className="toolbar-count">{list.length} prospectos</span></div>
      <div className="filters"><Select value={channel} aria-label="Canal de origen" onChange={event => setChannel(event.target.value)}><option value="">Todos los canales</option><Options items={channels} /></Select>
        <Select value={employee} aria-label="Empleado" onChange={event => setEmployee(event.target.value)}><option value="">Todos los empleados</option><option value="unassigned">Sin asignar</option><Options items={employees} /></Select>
        <Select value={property} aria-label="Propiedad" onChange={event => setParams(openParam(params, 'propiedad', event.target.value))}><option value="">Todas las propiedades</option><Options items={properties} /></Select>
        <Select value={status} aria-label="Estado comercial" onChange={event => setStatus(event.target.value)}><option value="">Todos los estados</option><Options items={commercialStatuses} /></Select>
        <Button kind="ghost" onClick={() => { setChannel(''); setEmployee(''); setStatus(''); setQuery(''); setView('Todos'); setParams(openParam(params, 'propiedad')) }}>Limpiar filtros</Button>
      </div><Table headers={['Prospecto', 'Canal', 'Propiedad de interés', 'Recibido', 'Responsable', 'Estado comercial', '']} empty={!list.length}>
        {list.map(lead => {
          const receivedDays = Math.max(0, Math.round((Date.parse(demoDay) - Date.parse(lead.received.slice(0, 10))) / 86400000))
          const origin = data.campaigns.find(item => item.id === lead.campaignId)?.name || data.forms.find(item => item.id === lead.formId)?.name
          return <tr key={lead.id}><td><div className="person"><Avatar name={lead.name} /><div><button className="text-link" onClick={() => leadDrawer(lead.id)}>{lead.name}</button>{lead.priority && <Star size={13} className="priority-star" aria-label="Alta prioridad" />}<small className="cell-detail">{lead.email}</small><small className="cell-detail">{lead.phone}</small></div></div></td><td><Source lead={lead} />{origin && <small className="cell-detail">{origin}</small>}</td>
            <td>{findProperty(lead.propertyId)?.name || 'Sin propiedad'}</td><td className="nowrap">{receivedDays === 0 ? 'Hoy' : receivedDays === 1 ? 'Ayer' : 'Hace ' + receivedDays + ' días'}</td>
            <td>{lead.employee ? <span className="person"><Avatar employee={lead.employee} small />{employeeName(lead.employee)}</span> : <span className="muted">Sin asignar</span>}</td>
            <td><StatusBadge>{lead.status}</StatusBadge></td><td>{mode === 'messages' ? <Button onClick={() => openAction(lead, 'whatsapp')}><MessageCircle size={15} /> Conversación</Button> : <Button onClick={() => leadDrawer(lead.id)}>Ver detalle <ArrowRight size={14} /></Button>}</td></tr>
        })}
      </Table></Panel>
    {selected && !action && <Dialog drawer title="Detalle del prospecto" onClose={() => setParams(openParam(params, 'lead'))}>
      <div className="stack"><Profile lead={selected} /><div className="row-actions"><StatusBadge>{selected.status}</StatusBadge>{selected.priority && <StatusBadge tone="amber">Alta prioridad</StatusBadge>}</div>
      <div className="form-grid"><Assignment lead={selected} /><Field label="Estado comercial"><Select value={selected.status} onChange={event => updateStatus(selected, event.target.value as CommercialStatus)}><Options items={commercialStatuses} /></Select></Field></div>
      <div className="row-actions drawer-actions"><Button onClick={() => updateStatus(selected, 'Contactado')}><Phone size={15} /> Contactar</Button><Button onClick={() => openAction(selected, 'whatsapp')}><MessageCircle size={15} /> WhatsApp</Button><Button onClick={() => updateStatus(selected, 'En seguimiento')}><Contact size={15} /> Enviar a seguimiento</Button><Button onClick={() => openAction(selected, 'visit')}><CalendarDays size={15} /> Agendar visita</Button><Button onClick={() => openAction(selected, 'archive')}><Archive size={15} /> Archivar</Button></div>
      <div className="drawer-section"><SectionHeader title="Fuente y datos de contacto" /><References lead={selected} /><div className="simple-row"><span className="muted"><Mail size={14} /> {selected.email}</span><span>{timeLabel(selected.received)}</span></div></div>
      <Answers lead={selected} /><div className="drawer-section"><SectionHeader title="Notas" />{selected.notes.map((text, i) => <p className="note" key={i}>{text}</p>)}
        <Field label="Nueva nota"><textarea className="input" rows={3} value={note} onChange={event => setNote(event.target.value)} placeholder="Escribe una nota de seguimiento…" /></Field><Button disabled={!note.trim()} onClick={() => { updateProspect(selected.id, { notes: [note.trim(), ...selected.notes] }, 'Nota de seguimiento agregada'); setNote(''); notify('Nota guardada.') }}>Guardar nota</Button></div>
      <div className="drawer-section"><SectionHeader title="Historial de actividad" />{selected.visit && <Info tone="green">Visita agendada para {dateLabel(selected.visit, true)}.</Info>}<ul className="timeline">{selected.activity.map((value, i) => <li key={i}>{value}</li>)}</ul></div></div>
    </Dialog>}
    {action && <Dialog title={action.mode === 'whatsapp' ? 'WhatsApp · ' + action.lead.name : action.mode === 'visit' ? 'Agendar visita' : 'Archivar prospecto'} onClose={() => setAction(undefined)}>
      {action.mode === 'whatsapp' ? <div className="stack"><Info>Conversación de demostración con {action.lead.phone}.</Info><div className="chat-preview"><p>Hola, me interesa conocer la propiedad. ¿Podemos agendar una visita?</p>{messages.map((text, index) => <p key={index}>{text}</p>)}</div><form className="question-row" onSubmit={event => { event.preventDefault(); if (!message.trim()) return; setMessages(previous => [...previous, message.trim()]); setMessage(''); updateProspect(action.lead.id, action.lead.status === 'Nuevo' ? { status: 'Contactado' } : {}, 'Conversación de WhatsApp simulada'); notify('Mensaje agregado a la conversación de demostración.') }}><Input aria-label="Mensaje" value={message} onChange={event => setMessage(event.target.value)} placeholder="Escribe un mensaje…" /><Button type="submit" disabled={!message.trim()} kind="primary"><Send size={16} /> Simular</Button></form></div>
        : action.mode === 'visit' ? <div className="stack"><Field label="Fecha de la visita"><Input type="date" value={visit} onChange={event => setVisit(event.target.value)} /></Field><Button kind="primary" disabled={!visit} onClick={() => { updateProspect(action.lead.id, { visit, status: 'Visita agendada' }, 'Visita agendada para ' + dateLabel(visit, true)); setAction(undefined); notify('Visita agendada en la demostración.') }}>Confirmar visita</Button></div>
        : <div className="stack"><p>{action.lead.name} quedará disponible en el filtro «Archivado».</p><Button kind="danger" onClick={() => { updateStatus(action.lead, 'Archivado'); setAction(undefined); setParams(openParam(params, 'lead')) }}>Archivar prospecto</Button></div>}
    </Dialog>}
  </div>
}
