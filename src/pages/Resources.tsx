import { ArrowRight, Bell, Copy, Image, Layers3, Pencil, Plus, Workflow } from 'lucide-react'
import { useState } from 'react'
import { Button, ButtonLink, EmptyState, Field, Info, Input, Options, Panel, SearchInput, SectionHeader, Select, StatusBadge, Switch, TextLink, Dialog, matches } from '../components/ui'
import { findProperty, properties } from '../data/mock'
import { newId, useStore } from '../data/store'
import type { Creative, Rule } from '../types'
import { campaignRoot, wizardRoot } from './MetaOverview'

export function Creatives() {
  const { data, setData, notify } = useStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [property, setProperty] = useState('')
  const [editing, setEditing] = useState<Creative>()
  const [selected, setSelected] = useState<string>()
  const records = data.creatives.filter(item => matches(query, item.name, item.text, findProperty(item.propertyId)?.name) && (!filter || filter === item.format) && (!property || property === item.propertyId))
  const active = data.creatives.find(item => item.id === selected)
  const create = () => setEditing({ id: newId('creative'), name: '', propertyId: '', format: 'Imagen única', title: '', text: '', images: [] })
  const save = () => {
    if (!editing || !editing.name.trim() || !editing.title.trim() || editing.images.length < (editing.format === 'Carrusel' ? 2 : 1)) return
    const record = editing
    setData(previous => ({ ...previous, creatives: previous.creatives.some(item => item.id === record.id) ? previous.creatives.map(item => item.id === record.id ? record : item) : [record, ...previous.creatives] }))
    notify('Creatividad guardada.')
    setEditing(undefined)
    setSelected(record.id)
  }
  const duplicate = (source: Creative) => {
    const item = { ...source, id: newId('creative'), name: source.name + ' · Copia' }
    setData(previous => ({ ...previous, creatives: [item, ...previous.creatives] }))
    notify('Creatividad duplicada.')
    setSelected(item.id)
  }
  return <div className="stack">
    <SectionHeader title="Biblioteca de creatividades" description="Reutiliza imágenes, carruseles y textos publicitarios de tus propiedades."><Button kind="primary" onClick={create}><Plus size={16} /> Crear creatividad</Button></SectionHeader>
    <Panel className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Buscar creatividad o texto…" /><Select value={property} aria-label="Propiedad" onChange={event => setProperty(event.target.value)}><option value="">Todas las propiedades</option><Options items={properties} /></Select><Select value={filter} aria-label="Formato" onChange={event => setFilter(event.target.value)}><option value="">Todos los formatos</option><Options items={['Imagen única', 'Carrusel']} /></Select><span className="toolbar-count">{records.length} recursos</span></Panel>
    <div className="property-grid">{records.map(item => <Panel className={'property-card creative-card ' + (selected === item.id ? 'selected' : '')} key={item.id}>
      <button className="property-photo" type="button" onClick={() => setSelected(item.id)} aria-label={'Ver ' + item.name}>{item.images[0] ? <img src={item.images[0]} alt="" /> : <span className="image-placeholder"><Image size={30} /></span>}<StatusBadge dot={false} tone="gray">{item.format}</StatusBadge></button>
      <div className="property-card-body"><span className="meta-ref">{findProperty(item.propertyId)?.name || 'Recurso de oficina'}</span><h2><button className="text-link" onClick={() => setSelected(item.id)}>{item.name}</button></h2><p className="creative-copy">{item.text}</p></div>
      <div className="property-card-footer"><Button kind="ghost" onClick={() => setEditing(item)}><Pencil size={15} /> Editar</Button><ButtonLink to={wizardRoot + '?creatividad=' + item.id} kind="ghost">Usar en campaña <ArrowRight size={14} /></ButtonLink></div>
    </Panel>)}</div>
    {!records.length && <Panel><EmptyState /></Panel>}
    {active && !editing && <Dialog drawer title={active.name} onClose={() => setSelected(undefined)}><div className="stack">
      <div className="ad-preview">{active.images[0] && <img src={active.images[0]} alt="" />}<div><h3>{active.title}</h3><p>{active.text}</p></div></div><div className="image-options">{active.images.map(src => <img key={src} src={src} alt="" />)}</div>
      <SectionHeader title="Anuncios asociados" />{data.campaigns.filter(item => item.creativeId === active.id).flatMap(item => data.ads.filter(ad => ad.campaignId === item.id).map(ad => <div key={ad.id} className="simple-row"><TextLink to={campaignRoot + '/' + item.id + '/anuncios'}>{ad.name}</TextLink><small>{item.name}</small></div>))}
      {!data.campaigns.some(item => item.creativeId === active.id && data.ads.some(ad => ad.campaignId === item.id)) && <p className="muted">Aún sin anuncios asociados.</p>}
      <div className="row-actions"><Button onClick={() => setEditing(active)}><Pencil size={15} /> Editar texto</Button><Button onClick={() => duplicate(active)}><Copy size={15} /> Duplicar</Button><ButtonLink to={wizardRoot + '?creatividad=' + active.id} kind="primary">Usar en campaña</ButtonLink></div>
    </div></Dialog>}
    {editing && <Dialog title="Editar creatividad" onClose={() => setEditing(undefined)}><div className="stack">
      <Field label="Nombre del recurso"><Input value={editing.name} onChange={event => setEditing({ ...editing, name: event.target.value })} /></Field>
      <div className="form-grid"><Field label="Propiedad"><Select value={editing.propertyId} onChange={event => { const p = findProperty(event.target.value); setEditing({ ...editing, propertyId: event.target.value, images: p?.images.slice(0, editing.format === 'Carrusel' ? 3 : 1) || [], title: editing.title || p?.name || '' }) }}><option value="">Seleccionar propiedad</option><Options items={properties} /></Select></Field>
      <Field label="Formato"><Select value={editing.format} onChange={event => { const format = event.target.value as Creative['format']; setEditing({ ...editing, format, images: format === 'Imagen única' ? editing.images.slice(0, 1) : editing.images }) }}><Options items={['Imagen única', 'Carrusel']} /></Select></Field></div>
      <div className="image-options">{findProperty(editing.propertyId)?.images.map((src, index) => <button type="button" aria-label={'Seleccionar foto ' + (index + 1)} aria-pressed={editing.images.includes(src)} key={src} onClick={() => setEditing({ ...editing, images: editing.format === 'Imagen única' ? [src] : editing.images.includes(src) ? editing.images.filter(item => item !== src) : [...editing.images, src] })}><img src={src} alt="" /></button>)}</div>
      <Field label="Título publicitario"><Input value={editing.title} onChange={event => setEditing({ ...editing, title: event.target.value })} /></Field><Field label="Texto publicitario"><textarea className="input" rows={4} value={editing.text} onChange={event => setEditing({ ...editing, text: event.target.value })} /></Field>
      <Button kind="primary" disabled={!editing.name.trim() || !editing.title.trim() || editing.images.length < (editing.format === 'Carrusel' ? 2 : 1)} onClick={save}>Guardar creatividad</Button>
    </div></Dialog>}
  </div>
}

export function Automations() {
  const { data, setData, notify } = useStore()
  const [edit, setEdit] = useState<Rule>()
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const records = data.rules.filter(item => matches(query, item.name, item.event, item.condition, item.action) && (!filter || (filter === 'Activas') === item.active))
  const save = (rule: Rule) => setData(previous => ({ ...previous, rules: previous.rules.some(item => item.id === rule.id) ? previous.rules.map(item => item.id === rule.id ? rule : item) : [rule, ...previous.rules] }))
  return <div className="stack">
    <SectionHeader title="Automatizaciones" description="Diseña reglas de asignación y alertas para el equipo comercial."><Button kind="primary" onClick={() => setEdit({ id: newId('rule'), name: '', event: 'Prospecto recibido', condition: '', action: '', active: true })}><Plus size={16} /> Crear regla</Button></SectionHeader>
    <Info>Configuración de demostración. Las reglas representan decisiones del equipo y alertas de interfaz.</Info>
    <Panel className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Buscar regla…" /><Select aria-label="Estado de automatización" value={filter} onChange={event => setFilter(event.target.value)}><option value="">Todas las reglas</option><Options items={['Activas', 'Pausadas']} /></Select></Panel>
    <div className="stack">{records.map(rule => <Panel className="rule-card" key={rule.id}><div className="rule-header"><span className={'metric-icon ' + (rule.action.includes('alerta') ? 'amber' : 'blue')}>{rule.action.includes('alerta') ? <Bell size={17} /> : <Workflow size={17} />}</span><div><strong>{rule.name}</strong><StatusBadge>{rule.active ? 'Activa' : 'Pausada'}</StatusBadge></div><Button kind="ghost" onClick={() => setEdit(rule)}><Pencil size={15} /> Editar</Button><Switch label={'Activar ' + rule.name} checked={rule.active} onChange={active => { save({ ...rule, active }); notify(active ? 'Regla activada.' : 'Regla pausada.') }} /></div>
      <div className="rule-flow"><div><small>Evento</small><strong>{rule.event}</strong></div><ArrowRight size={16} /><div><small>Condición</small><strong>{rule.condition}</strong></div><ArrowRight size={16} /><div><small>Acción</small><strong>{rule.action}</strong></div></div></Panel>)}
      {!records.length && <Panel><EmptyState /></Panel>}
    </div>
    {edit && <Dialog title="Configurar automatización" onClose={() => setEdit(undefined)}><div className="stack">
      <Field label="Nombre"><Input value={edit.name} onChange={event => setEdit({ ...edit, name: event.target.value })} /></Field>
      <Field label="Evento"><Select value={edit.event} onChange={event => setEdit({ ...edit, event: event.target.value })}><Options items={['Prospecto recibido', 'Prospecto asignado', 'Sin contacto', 'Error de recepción', 'Métrica publicitaria actualizada']} /></Select></Field>
      <Field label="Condición"><Input placeholder="Ej. Formulario de una propiedad" value={edit.condition} onChange={event => setEdit({ ...edit, condition: event.target.value })} /></Field>
      <Field label="Acción"><Input placeholder="Ej. Asignar al responsable de la propiedad" value={edit.action} onChange={event => setEdit({ ...edit, action: event.target.value })} /></Field>
      <div className="simple-row"><span>Activar regla</span><Switch label="Activar regla" checked={edit.active} onChange={active => setEdit({ ...edit, active })} /></div>
      <Button kind="primary" disabled={![edit.name, edit.condition, edit.action].every(item => item.trim())} onClick={() => { save(edit); setEdit(undefined); notify('Regla de demostración guardada.') }}><Layers3 size={16} /> Guardar regla</Button>
    </div></Dialog>}
  </div>
}
