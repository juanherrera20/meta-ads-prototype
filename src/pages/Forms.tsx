import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CircleCheck, ClipboardList, Download, Plus, RefreshCw, Send, ShieldCheck, Smartphone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, ButtonLink, Checkbox, Details, Dialog, EmptyState, EmployeeSelector, Field, Info, Input, Options, Panel, SearchInput, SectionHeader, Select, StatusBadge, Switch, Table, TextLink, matches } from '../components/ui'
import { employeeName, findProperty, pageName, pages, properties } from '../data/mock'
import { timeLabel } from '../data/metrics'
import { newId, useStore } from '../data/store'
import type { CaptureDestination, InstantForm } from '../types'
import { campaignRoot, formRoot, leadRoot, metaRoot } from './MetaOverview'

const captureDestinations: CaptureDestination[] = ['Bandeja de oficina', 'Empleado específico', 'Distribución automática']
const contactOptions = ['Nombre completo', 'Correo electrónico', 'Teléfono', 'Ciudad']

export function Forms() {
  const { data, setData, notify } = useStore()
  const [page, setPage] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [result, setResult] = useState(false)
  const records = data.forms.filter(item => (!page || page === item.pageId) && (!status || (status === 'Activa') === item.capture) && matches(query, item.name, pageName(item.pageId)))
  const findForms = () => {
    if (!data.integration.connected || !data.integration.pages.length) { notify('Selecciona una página autorizada en Configuración.'); return }
    setResult(true)
  }
  return <div className="stack">
    <SectionHeader title="Formularios instantáneos" description="Controla la captura de la oficina y la recepción desde cada página de Facebook.">
      <Button onClick={findForms}><Download size={16} /> Buscar formularios en Meta</Button><ButtonLink to={formRoot + '/nuevo'} kind="primary"><Plus size={16} /> Crear formulario</ButtonLink>
    </SectionHeader>
    <Panel><div className="toolbar">
      <Select aria-label="Página de Facebook" value={page} onChange={event => setPage(event.target.value)}><option value="">Todas las páginas</option><Options items={pages} /></Select>
      <SearchInput value={query} onChange={setQuery} placeholder="Buscar formulario…" /><Select aria-label="Estado de captura" value={status} onChange={event => setStatus(event.target.value)}><option value="">Cualquier captura</option><Options items={['Activa', 'Pausada']} /></Select><span className="toolbar-count">{records.length} formularios</span>
    </div><Table headers={['Formulario', 'Captura CRM', 'Recibidos', 'Último prospecto', 'Destino', 'Responsable', 'Recepción', '']} empty={!records.length}>
      {records.map(item => {
        const leads = data.prospects.filter(lead => lead.formId === item.id).sort((a, b) => b.received.localeCompare(a.received))
        const reception = data.integration.connected && data.integration.pages.includes(item.pageId) && data.subscriptions[item.pageId]?.active
        return <tr key={item.id}><td><TextLink to={formRoot + '/' + item.id}>{item.name}</TextLink><small className="cell-detail">{pageName(item.pageId)} · {item.publication}</small></td>
          <td><Switch label={'Captura de ' + item.name} checked={item.capture} onChange={checked => { setData(previous => ({ ...previous, forms: previous.forms.map(form => form.id === item.id ? { ...form, capture: checked } : form) })); notify(checked ? 'Captura activada.' : 'Captura pausada.') }} /></td><td>{leads.filter(lead => lead.recovery === 'Recuperado').length}</td><td>{timeLabel(leads.find(lead => lead.recovery === 'Recuperado')?.received)}</td><td>{item.destination}</td><td>{employeeName(item.employee)}</td><td><StatusBadge>{reception ? 'Suscrita' : 'No suscrita'}</StatusBadge></td><td><ButtonLink to={formRoot + '/' + item.id}>Ver detalle <ArrowRight size={14} /></ButtonLink></td></tr>
      })}
    </Table></Panel>
    <SubscriptionPanel ids={page ? [page] : pages.map(item => item.id)} />
    {result && <Dialog title="Formularios encontrados" onClose={() => setResult(false)}><div className="stack"><Info>Búsqueda simulada en las páginas seleccionadas para la integración.</Info>
      {data.forms.filter(item => item.publication === 'Importado de Meta' && data.integration.pages.includes(item.pageId) && (!page || item.pageId === page)).map(item => <div key={item.id} className="simple-row"><strong>{item.name}</strong><StatusBadge>Importado de Meta</StatusBadge></div>)}
      {!data.forms.some(item => item.publication === 'Importado de Meta' && data.integration.pages.includes(item.pageId) && (!page || item.pageId === page)) && <EmptyState />}
      <Button kind="primary" onClick={() => { setResult(false); setQuery(''); setStatus(''); notify('Búsqueda simulada completada.') }}>Actualizar listado</Button>
    </div></Dialog>}
  </div>
}

export function SubscriptionPanel({ ids }: { ids: string[] }) {
  const { data, setData, notify } = useStore()
  const change = (id: string, restore: boolean) => {
    if (!data.integration.connected || !data.integration.pages.includes(id)) { notify('Selecciona esta página en la configuración de Meta.'); return }
    setData(previous => ({
      ...previous, subscriptions: { ...previous.subscriptions, [id]: { ...previous.subscriptions[id], active: restore || previous.subscriptions[id].active, checked: timeLabel(new Date().toISOString()) } },
    }))
    notify(restore ? 'Suscripción simulada restaurada.' : data.subscriptions[id].active ? 'Suscripción comprobada. Recepción activa.' : 'Suscripción comprobada. Puedes restaurarla.')
  }
  return <Panel><div className="panel-heading"><SectionHeader title="Recepción automática por página" description="Suscripción leadgen de Facebook y actividad de recepción." /></div>
    <Table headers={['Página de Facebook', 'Suscripción', 'Última comprobación', 'Último evento', 'Recepción', 'Acciones']} empty={!ids.length}>{ids.map(id => {
      const item = data.subscriptions[id]
      if (!item) return null
      const authorized = data.integration.connected && data.integration.pages.includes(id)
      return <tr key={id}><td><strong>{pageName(id)}</strong></td><td><StatusBadge>{item.active ? 'Suscrita' : 'No suscrita'}</StatusBadge></td><td>{item.checked || '—'}</td><td>{item.lastEvent || '—'}</td><td><StatusBadge tone={authorized && item.active ? 'green' : 'amber'}>{authorized && item.active ? 'Operativa' : 'Requiere revisión'}</StatusBadge></td>
        <td><div className="row-actions"><Button onClick={() => change(id, false)}><ShieldCheck size={15} /> Comprobar suscripción</Button><Button onClick={() => change(id, true)}><RefreshCw size={14} /> Restaurar suscripción</Button></div></td></tr>
    })}</Table>
  </Panel>
}

export function FormDetail() {
  const { formId } = useParams()
  const { data, setData, simulate, notify } = useStore()
  const navigate = useNavigate()
  const item = data.forms.find(form => form.id === formId)
  const [destination, setDestination] = useState(item?.destination || captureDestinations[0])
  const [employee, setEmployee] = useState(item?.employee || '')
  const [propertyId, setPropertyId] = useState(item?.propertyId || '')
  if (!item) return <EmptyState title="Formulario no disponible" description="Consulta los formularios de la oficina."><ButtonLink to={formRoot}>Volver a formularios</ButtonLink></EmptyState>
  const leads = data.prospects.filter(lead => lead.formId === item.id)
  const campaigns = data.campaigns.filter(campaign => campaign.formId === item.id)
  const activeRules = data.rules.filter(rule => rule.condition.includes(item.name) || rule.name === 'Distribución de oficina' && item.destination === 'Distribución automática')
  const update = (value: Partial<InstantForm>) => setData(previous => ({ ...previous, forms: previous.forms.map(form => form.id === item.id ? { ...form, ...value } : form) }))
  return <div className="stack">
    <Link className="back-link" to={formRoot}><ArrowLeft size={15} /> Volver a formularios</Link>
    <div className="entity-header"><div><div className="inline-heading"><h2>{item.name}</h2><StatusBadge>{item.publication}</StatusBadge></div><p>{pageName(item.pageId)} · {item.propertyId ? findProperty(item.propertyId)?.name : 'Sin propiedad asociada'}</p></div>
      <Button kind="primary" onClick={() => { const id = simulate(item.id); if (id) navigate(leadRoot + '?lead=' + id) }}><Send size={15} /> Simular recepción de prospecto</Button></div>
    <div className="two-columns">
      <Panel className="fitted-panel stack"><SectionHeader title="Configuración de captura" description="Define qué ocurre al recibir un evento de esta página." />
        <div className="simple-row"><div><strong>{item.capture ? 'Captura activa' : 'Captura pausada'}</strong><small className="cell-detail">Incorporación de prospectos al CRM</small></div><Switch label="Activar captura" checked={item.capture} onChange={checked => { update({ capture: checked }); notify(checked ? 'Captura activada.' : 'Captura pausada.') }} /></div>
        <Field label="Destino"><Select value={destination} onChange={event => setDestination(event.target.value as CaptureDestination)}><Options items={captureDestinations} /></Select></Field>
        {destination === 'Empleado específico' && <Field label="Responsable"><EmployeeSelector value={employee} onChange={setEmployee} /></Field>}
        <Field label="Propiedad asociada"><Select value={propertyId} onChange={event => setPropertyId(event.target.value)}><option value="">Sin propiedad</option><Options items={properties} /></Select></Field>
        <Button kind="primary" disabled={destination === 'Empleado específico' && !employee} onClick={() => { update({ destination, employee: destination === 'Empleado específico' ? employee : '', propertyId }); notify('Configuración de captura guardada.') }}>Guardar configuración</Button>
      </Panel>
      <Panel className="fitted-panel stack"><SectionHeader title="Contenido del formulario" description={item.title} /><p className="muted">{item.description}</p><Details items={[{ label: 'Campos de contacto', value: item.contactFields.join(', ') }, { label: 'Preguntas', value: <ol className="plain-numbered">{item.questions.map((question, i) => <li key={i}>{question}</li>)}</ol> }, { label: 'Confirmación', value: item.thanks }, { label: 'Llamada a la acción', value: item.cta }]} />
        <SectionHeader title="Reglas de asignación" />{activeRules.length ? activeRules.map(rule => <div className="simple-row" key={rule.id}><TextLink to={metaRoot + '/automatizaciones'}>{rule.name}</TextLink><StatusBadge>{rule.active ? 'Activa' : 'Pausada'}</StatusBadge></div>) : <p className="muted">Se aplica el destino configurado.</p>}
      </Panel>
    </div>
    <SubscriptionPanel ids={[item.pageId]} />
    <Panel><div className="panel-heading"><SectionHeader title="Prospectos recibidos"><ButtonLink to={leadRoot + '?formulario=' + item.id}>Ver leads de este formulario <ArrowRight size={14} /></ButtonLink></SectionHeader></div><Table headers={['Prospecto', 'Recepción', 'Responsable', 'Estado', 'Respuestas']} empty={!leads.length}>
      {leads.map(lead => <tr key={lead.id}><td><strong>{lead.name}</strong></td><td>{timeLabel(lead.received)}</td><td>{employeeName(lead.employee)}</td><td><StatusBadge>{lead.recovery || 'Recuperado'}</StatusBadge></td><td><TextLink to={leadRoot + '?lead=' + lead.id}>Ver respuestas</TextLink></td></tr>)}
    </Table></Panel>
    <Panel className="fitted-panel"><SectionHeader title="Campañas relacionadas" />{campaigns.length ? campaigns.map(campaign => <div className="simple-row" key={campaign.id}><TextLink to={campaignRoot + '/' + campaign.id}>{campaign.name}</TextLink><StatusBadge>{campaign.status}</StatusBadge></div>) : <p className="muted">Aún no hay campañas vinculadas.</p>}</Panel>
  </div>
}

export function FormEditor() {
  const { data, setData, notify } = useStore()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<InstantForm>(() => ({
    id: newId('form'), name: '', pageId: data.integration.pages[0] || pages[0].id, propertyId: '', capture: false, publication: 'Borrador',
    destination: 'Bandeja de oficina', employee: '', contactFields: contactOptions.slice(0, 3), questions: ['¿Qué información te interesa?'],
    title: 'Solicita más información', description: 'Completa tus datos y un asesor se pondrá en contacto.',
    privacy: 'https://realtyexperts.example/privacidad', thanks: 'Gracias por tu interés.', cta: 'Ver propiedad',
  }))
  const [stage, setStage] = useState(false)
  const update = (value: Partial<InstantForm>) => setDraft(previous => ({ ...previous, ...value }))
  const move = (index: number, direction: number) => {
    const questions = [...draft.questions]
    const target = index + direction
    if (target < 0 || target >= questions.length) return
    ;[questions[index], questions[target]] = [questions[target], questions[index]]
    update({ questions })
  }
  const save = (demo: boolean) => {
    if (demo && (!draft.name.trim() || !draft.title.trim() || !draft.privacy.trim() || !draft.contactFields.length)) { notify('Completa el nombre, el título, la política y un campo de contacto.'); return }
    const record = { ...draft, name: draft.name.trim() || 'Formulario sin título', questions: draft.questions.filter(question => question.trim()), publication: demo ? 'Demostración' as const : 'Borrador' as const }
    setData(previous => ({ ...previous, forms: [record, ...previous.forms] }))
    notify(demo ? 'Formulario de demostración creado.' : 'Borrador de formulario guardado.')
    navigate(formRoot + '/' + record.id)
  }
  return <div className="stack">
    <Link className="back-link" to={formRoot}><ArrowLeft size={15} /> Volver a formularios</Link>
    <SectionHeader title="Crear formulario instantáneo" description="Edita el contenido y revisa la experiencia móvil."><Button onClick={() => save(false)}>Guardar borrador</Button><Button kind="primary" onClick={() => save(true)}><Plus size={16} /> Crear formulario de demostración</Button></SectionHeader>
    <Info tone="amber">Propuesta futura. La creación y publicación de formularios en Meta está pendiente de validación técnica. Este editor guarda registros de demostración.</Info>
    <div className="two-columns form-editor">
      <Panel className="fitted-panel stack"><SectionHeader title="Contenido y campos" /><div className="form-grid">
        <Field label="Nombre del formulario"><Input value={draft.name} onChange={event => update({ name: event.target.value })} /></Field>
        <Field label="Página asociada"><Select value={draft.pageId} onChange={event => update({ pageId: event.target.value })}><Options items={pages} /></Select></Field>
      </div><Field label="Título"><Input value={draft.title} onChange={event => update({ title: event.target.value })} /></Field>
      <Field label="Descripción"><textarea className="input" rows={3} value={draft.description} onChange={event => update({ description: event.target.value })} /></Field>
      <div><h3>Campos de contacto</h3><div className="checkbox-grid">{contactOptions.map(value => <Checkbox key={value} checked={draft.contactFields.includes(value)} onChange={checked => update({ contactFields: checked ? [...draft.contactFields, value] : draft.contactFields.filter(item => item !== value) })}>{value}</Checkbox>)}</div></div>
      <div className="stack"><SectionHeader title="Preguntas personalizadas"><Button onClick={() => update({ questions: [...draft.questions, ''] })}><Plus size={15} /> Agregar pregunta</Button></SectionHeader>
        {draft.questions.map((question, i) => <div className="question-row" key={i}><Input aria-label={'Pregunta ' + (i + 1)} placeholder="Escribe una pregunta" value={question} onChange={event => update({ questions: draft.questions.map((value, index) => i === index ? event.target.value : value) })} /><Button className="icon-btn" aria-label="Subir pregunta" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></Button><Button className="icon-btn" aria-label="Bajar pregunta" disabled={i === draft.questions.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></Button><Button kind="ghost" className="icon-btn" aria-label="Eliminar pregunta" onClick={() => update({ questions: draft.questions.filter((_, index) => index !== i) })}><Trash2 size={15} /></Button></div>)}</div>
      <Field label="Política de privacidad"><Input type="url" value={draft.privacy} onChange={event => update({ privacy: event.target.value })} /></Field>
      <Field label="Mensaje de agradecimiento"><Input value={draft.thanks} onChange={event => update({ thanks: event.target.value })} /></Field>
      <Field label="Llamada a la acción"><Select value={draft.cta} onChange={event => update({ cta: event.target.value })}><Options items={['Ver propiedad', 'Visitar sitio', 'Contactar']} /></Select></Field>
      </Panel>
      <Panel className="fitted-panel mobile-form-panel"><SectionHeader title="Vista previa móvil"><Smartphone size={18} className="muted" /></SectionHeader><div className="phone-preview">
        <div className="phone-top" /><small>{pageName(draft.pageId)}</small>{stage ? <><CircleCheck size={29} /><h3>{draft.thanks}</h3><span className="subtle-pill">{draft.cta}</span><Button onClick={() => setStage(false)}>Volver al formulario</Button></> : <><ClipboardList size={25} /><h3>{draft.title}</h3><p>{draft.description}</p>{[...draft.contactFields, ...draft.questions.filter(Boolean)].map((field, i) => <label key={i}>{field}<Input placeholder="Respuesta" /></label>)}<small>Política de privacidad</small><Button kind="primary" onClick={() => setStage(true)}>Vista de confirmación</Button></>}
      </div></Panel>
    </div>
  </div>
}
