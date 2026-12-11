import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Eye, Globe2, Image, LayoutTemplate, ListChecks, MessageCircle, MousePointer2, Plus, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, ButtonLink, Checkbox, Details, Field, Info, Input, Options, Panel, SearchInput, SectionHeader, Segmented, Select, StatusBadge, matches } from '../components/ui'
import { accountName, accounts, demoDay, findProperty, landingUrl, objectives, pageName, pages, placements, portfolios, properties, propertyUrl } from '../data/mock'
import { money } from '../data/metrics'
import { newId, useStore } from '../data/store'
import type { Campaign, CampaignStatus, Creative, Destination, Objective } from '../types'
import { campaignRoot, wizardRoot } from './MetaOverview'

const steps = ['Objetivo', 'Propiedad y destino', 'Identidad publicitaria', 'Configuración', 'Creatividad', 'Revisión']
const objectiveCards = [
  { title: 'Tráfico hacia una propiedad', text: 'Dirige a las personas a la URL pública de una propiedad.', icon: MousePointer2 },
  { title: 'Formulario instantáneo', text: 'Capta datos en un formulario asociado a una página de Meta.', icon: ListChecks },
  { title: 'Prospectos mediante landing', text: 'Envía visitantes a una landing publicada para captar su interés.', icon: Globe2 },
  { title: 'Conversaciones por WhatsApp', text: 'Invita a iniciar una conversación con la oficina.', icon: MessageCircle },
]
const destinations: Record<Objective, Destination> = {
  'Tráfico a propiedad': 'Ficha pública', 'Formulario instantáneo': 'Formulario instantáneo',
  'Prospectos en landing': 'Landing personalizada', 'Conversaciones por WhatsApp': 'WhatsApp',
}
const ctas = ['Más información', 'Agendar visita', 'Contactar', 'Ver propiedad', 'Enviar mensaje']
const today = demoDay
const placementNote = 'Las ubicaciones adicionales son propuestas sujetas a validación.'

function newDraft(propertyId: string, accountId: string, pageId: string, creative?: Creative): Campaign {
  const property = findProperty(propertyId)
  return {
    id: newId('campaign'), name: property ? property.name + ' · Nueva campaña' : '', status: 'Borrador', objective: objectives[0],
    propertyId, budget: 350, budgetType: 'Diario', accountId, pageId, created: today, start: today, end: '', country: 'México',
    placements: [placements[0], placements[1]], destination: 'Ficha pública', formId: '', creativeId: creative?.id || '', title: creative?.title ?? (property ? 'Conoce ' + property.name : ''),
    text: creative?.text ?? 'Descubre la propiedad y agenda una visita con nuestro equipo.', cta: 'Más información', format: creative?.format ?? 'Imagen única', images: creative?.images ?? property?.images.slice(0, 1) ?? [],
  }
}

export function Wizard() {
  const { data, saveCampaign, notify } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const { campaignId } = useParams()
  const [params] = useSearchParams()
  const existing = data.campaigns.find(item => item.id === campaignId)
  const landingParam = data.landings.find(item => item.id === params.get('landing'))
  const creativeParam = data.creatives.find(item => item.id === params.get('creatividad'))
  const propertyId = params.get('propiedad') || landingParam?.propertyId || creativeParam?.propertyId || ''
  const defaultAccount = accounts.find(item => data.integration.accounts.includes(item.id)) ?? accounts[0]
  const defaultPage = pages.find(item => item.portfolioId === defaultAccount.portfolioId && data.integration.pages.includes(item.id)) ?? pages[0]
  const draftKey = 'bb-wizard:' + location.pathname + location.search
  const [restored] = useState<{ draft: Campaign; step: number } | null>(() => {
    try { return JSON.parse(sessionStorage.getItem(draftKey) ?? 'null') } catch { return null }
  })
  const [draft, setDraft] = useState<Campaign>(() => restored?.draft ?? existing ?? {
    ...newDraft(propertyId, defaultAccount.id, defaultPage.id, creativeParam),
    ...(landingParam?.published ? { objective: objectives[2], destination: 'Landing personalizada', landingId: landingParam.id } : {}),
  })
  const [step, setStep] = useState(restored?.step ?? 0)
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState('Facebook')
  const [imageIndex, setImageIndex] = useState(0)
  const [showErrors, setShowErrors] = useState(false)
  useEffect(() => {
    try { sessionStorage.setItem(draftKey, JSON.stringify({ draft, step })) } catch { /* Temporary drafts are optional. */ }
  }, [draft, step, draftKey])
  const update = (changes: Partial<Campaign>) => setDraft(current => ({ ...current, ...changes }))
  const property = findProperty(draft.propertyId)
  const landing = data.landings.find(item => item.propertyId === draft.propertyId && item.type === 'Propiedad')
  const officeLanding = data.landings.find(item => item.id === draft.landingId && item.type === 'Oficina' && item.published)
  const publishedLanding = officeLanding || (landing?.published ? landing : undefined)
  const account = accounts.find(item => item.id === draft.accountId)
  const portfolio = portfolios.find(item => item.id === account?.portfolioId)
  const page = pages.find(item => item.id === draft.pageId)
  const form = data.forms.find(item => item.id === draft.formId)
  const availablePages = pages.filter(item => item.portfolioId === account?.portfolioId && data.integration.pages.includes(item.id))
  const formChoices = data.forms.filter(item => item.publication !== 'Borrador' && (!item.propertyId || item.propertyId === draft.propertyId))
  const filteredProperties = properties.filter(item => matches(query, item.name, item.ref, item.location))
  const invalid = [
    '', !property ? 'Selecciona la propiedad que quieres promocionar.' : draft.destination === 'Formulario instantáneo' && !form ? 'Selecciona un formulario instantáneo.' : '',
    !data.integration.accounts.includes(draft.accountId) || !availablePages.some(item => item.id === draft.pageId) ? 'Selecciona una cuenta y una página autorizadas en la demostración.' : draft.destination === 'Formulario instantáneo' && form?.pageId !== draft.pageId ? 'Usa la misma página del formulario seleccionado.' : '',
    !draft.budget || !draft.start || (draft.end && draft.end < draft.start) || !draft.placements.length ? 'Comprueba el presupuesto, las fechas y las ubicaciones.' : '',
    !draft.title.trim() || !draft.text.trim() || draft.images.length < (draft.format === 'Carrusel' ? 2 : 1) ? 'Añade un título, un texto y las imágenes requeridas para el formato.' : '',
    !draft.name.trim() ? 'Escribe un nombre para la campaña.' : '',
  ]
  function selectProperty(id: string) {
    const target = findProperty(id)!
    const hasLanding = officeLanding || data.landings.some(item => item.propertyId === id && item.published)
    const destination = draft.destination === 'Landing personalizada' && !hasLanding ? 'Ficha pública' : draft.objective === objectives[2] && hasLanding ? 'Landing personalizada' : draft.destination
    update({ propertyId: id, name: target.name + ' · Nueva campaña', destination, landingId: officeLanding?.id, formId: '', images: target.images.slice(0, draft.format === 'Carrusel' ? 3 : 1), creativeId: '', title: 'Conoce ' + target.name })
    setImageIndex(0)
  }
  const targetLabel = draft.destination === 'Landing personalizada' && !publishedLanding ? 'Ficha pública' : draft.destination
  const destinationValue = targetLabel === 'WhatsApp' ? 'Oficina Polanco · +52 55 0000 0200' : targetLabel === 'Formulario instantáneo' ? form?.name || 'Seleccionar formulario' : targetLabel === 'Landing personalizada' && publishedLanding ? landingUrl(publishedLanding) : property ? propertyUrl(property.id) : '—'
  const studio = property ? '/marketing/landings/studio/' + property.id + '?volver=' + encodeURIComponent(location.pathname + location.search) : ''
  const save = (status: CampaignStatus, validate: boolean) => {
    const invalidStep = invalid.findIndex(Boolean)
    if (validate && invalidStep >= 0) { setStep(invalidStep); setShowErrors(true); return }
    const item = { ...draft, name: draft.name.trim() || 'Campaña sin título', status, destination: targetLabel as Destination, landingId: targetLabel === 'Landing personalizada' ? publishedLanding?.id : undefined }
    saveCampaign(item, status !== 'Borrador')
    try { sessionStorage.removeItem(draftKey) } catch { /* No local storage. */ }
    notify(status === 'Borrador' ? 'Borrador de campaña guardado.' : status === 'Creada en pausa' ? 'Campaña creada en pausa.' : 'Cambios de campaña guardados.')
    navigate(campaignRoot + '/' + item.id)
  }
  const next = () => {
    if (invalid[step]) { setShowErrors(true); return }
    setShowErrors(false)
    setStep(step + 1)
    window.scrollTo(0, 0)
  }
  if (campaignId && !existing) return <div className="page"><Info>La campaña solicitada no está disponible.</Info><ButtonLink to={campaignRoot}>Volver a campañas</ButtonLink></div>
  return <div className="page wizard-page">
    <Link to={existing ? campaignRoot + '/' + existing.id : campaignRoot} className="back-link"><ArrowLeft size={15} /> {existing ? 'Volver a campaña' : 'Volver a campañas'}</Link>
    <div className="page-header"><div><h1>{existing ? 'Editar campaña' : 'Crear campaña'}</h1><p>Asistente de publicidad inmobiliaria · demostración</p></div>{(!existing || existing.status === 'Borrador') && <Button onClick={() => save('Borrador', false)}>Guardar borrador</Button>}</div>
    <div className="wizard-layout">
      <Panel className="wizard-steps"><span>CONFIGURACIÓN</span>{steps.map((label, index) => <button type="button" key={label} className={step === index ? 'current' : step > index ? 'complete' : ''} disabled={index > step} onClick={() => { setStep(index); setShowErrors(false) }}><b>{index < step ? <Check size={15} /> : index + 1}</b>{label}</button>)}</Panel>
      <Panel className="wizard-body">
        <SectionHeader title={steps[step]} description={['Elige el resultado que quieres obtener.', 'Vincula una propiedad y define a dónde llegarán las personas.', 'Elige la cuenta y la página que representarán a la oficina.', 'Define la entrega, el calendario y la inversión.', 'Prepara el contenido y revisa cómo se verá en cada canal.', 'Confirma la información antes de guardar la campaña.'][step]} />
        {step === 0 && <div className="objective-grid">{objectiveCards.map(({ title, text, icon: Icon }, i) => <button type="button" className={'objective-card ' + (draft.objective === objectives[i] ? 'selected' : '')} key={title} aria-pressed={draft.objective === objectives[i]} onClick={() => update({ objective: objectives[i], destination: destinations[objectives[i]], formId: '', ...(i === 3 ? { cta: 'Enviar mensaje' } : {}) })}>
          <span className="metric-icon rose"><Icon size={19} /></span><strong>{title}</strong><p>{text}</p><StatusBadge dot={false} tone={i ? 'amber' : 'green'}>{i ? 'Propuesta a validar' : 'Flujo existente'}</StatusBadge>
        </button>)}</div>}
        {step === 1 && <div className="stack">
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por referencia o nombre…" />
          <div className="wizard-properties">{filteredProperties.map(item => <button type="button" key={item.id} aria-pressed={item.id === draft.propertyId} className={item.id === draft.propertyId ? 'selected' : ''} onClick={() => selectProperty(item.id)}><img src={item.images[0]} alt="" /><span><strong>{item.name}</strong><small>{item.ref} · {item.location}</small></span>{item.id === draft.propertyId && <Check size={17} />}</button>)}{!filteredProperties.length && <p className="muted">No se encontraron propiedades.</p>}</div>
          {(draft.objective === objectives[0] || draft.objective === objectives[2]) && <div className="stack">
            <Field label="Destino del anuncio"><Select value={targetLabel} onChange={event => update({ destination: event.target.value as Destination })}><option>Ficha pública</option><option disabled={!publishedLanding}>Landing personalizada</option></Select></Field>
            {property && <div className="destination-box"><div><strong>{destinationValue}</strong><small>{officeLanding && targetLabel === 'Landing personalizada' ? 'Landing de oficina publicada' : landing?.published ? 'Landing publicada en la URL pública de la propiedad' : 'Ficha pública disponible. Studio permite personalizar esta misma URL.'}</small></div><ButtonLink to={studio}><LayoutTemplate size={16} /> Abrir Studio</ButtonLink></div>}
          </div>}
          {draft.objective === objectives[1] && <Field label="Formulario instantáneo"><Select value={draft.formId} onChange={event => {
            const item = data.forms.find(record => record.id === event.target.value)
            const targetPage = pages.find(record => record.id === item?.pageId)
            const targetAccount = accounts.find(record => record.portfolioId === targetPage?.portfolioId && data.integration.accounts.includes(record.id))
            update({ formId: event.target.value, ...(targetAccount && targetPage ? { accountId: targetAccount.id, pageId: targetPage.id } : {}) })
          }}><option value="">Seleccionar formulario</option><Options items={formChoices} /></Select></Field>}
          {draft.objective === objectives[3] && <Field label="Destino de WhatsApp"><Select><option>Oficina Polanco · +52 55 0000 0200</option></Select></Field>}
        </div>}
        {step === 2 && <div className="stack">
          <div className="form-grid three"><Field label="Cuenta publicitaria"><Select value={draft.accountId} onChange={event => {
            const target = accounts.find(item => item.id === event.target.value)
            const defaultIdentity = pages.find(item => item.portfolioId === target?.portfolioId && data.integration.pages.includes(item.id))
            update({ accountId: event.target.value, pageId: defaultIdentity?.id || '' })
          }}><option value="">Seleccionar cuenta</option><Options items={accounts.filter(item => data.integration.accounts.includes(item.id))} /></Select></Field>
          <Field label="Portafolio empresarial"><Input readOnly value={portfolio?.name || '—'} /></Field>
          <Field label="Página de Facebook"><Select value={draft.pageId} onChange={event => update({ pageId: event.target.value })}><option value="">Seleccionar página</option><Options items={availablePages} /></Select></Field></div>
          {page && <div className="post-preview"><span className="metric-icon blue"><Globe2 size={18} /></span><div><strong>{page.name}</strong><small>Publicación reciente · 8 dic 2026</small><p>{page.post}</p></div>{property && <img src={property.images[0]} alt="Foto de publicación simulada" />}</div>}
          {form && form.pageId !== draft.pageId && <Info tone="amber">El formulario está asociado a {pageName(form.pageId)}.</Info>}
        </div>}
        {step === 3 && <div className="stack">
          <div className="form-grid"><Field label="Tipo de presupuesto"><Select value={draft.budgetType} onChange={event => update({ budgetType: event.target.value as Campaign['budgetType'] })}><Options items={['Diario', 'Total']} /></Select></Field><Field label="Presupuesto (MXN)"><Input type="number" min="1" value={draft.budget || ''} onChange={event => update({ budget: Math.max(0, Number(event.target.value)) })} /></Field>
          <Field label="Fecha de inicio"><Input type="date" value={draft.start} onChange={event => update({ start: event.target.value })} /></Field><Field label="Fecha de finalización"><Input type="date" min={draft.start} value={draft.end} onChange={event => update({ end: event.target.value })} /></Field>
          <Field label="País de entrega"><Select value={draft.country} onChange={event => update({ country: event.target.value })}><Options items={['México', 'Colombia', 'Estados Unidos']} /></Select></Field><Field label="Categoría especial"><Input readOnly value="Vivienda" /></Field></div>
          <div><h3>Ubicaciones publicitarias</h3><div className="checkbox-grid">{placements.map(name => <Checkbox key={name} checked={draft.placements.includes(name)} onChange={checked => update({ placements: checked ? [...draft.placements, name] : draft.placements.filter(item => item !== name) })}>{name}</Checkbox>)}</div></div>
          <Info>{placementNote} La categoría de vivienda aplica a toda la campaña simulada.</Info>
        </div>}
        {step === 4 && <div className="two-columns creative-columns">
          <div className="stack"><Field label="Creatividad existente"><Select value={draft.creativeId} onChange={event => {
            const choice = data.creatives.find(item => item.id === event.target.value)
            if (choice) update({ creativeId: choice.id, title: choice.title, text: choice.text, format: choice.format, images: choice.images })
            else update({ creativeId: '' })
            setImageIndex(0)
          }}><option value="">Usar recursos de la propiedad</option><Options items={data.creatives.filter(item => !item.propertyId || item.propertyId === draft.propertyId || item.id === draft.creativeId)} /></Select></Field>
          <Field label="Formato"><Select value={draft.format} onChange={event => { const format = event.target.value as Campaign['format']; update({ format, images: format === 'Imagen única' ? draft.images.slice(0, 1) : draft.images }); setImageIndex(0) }}><Options items={['Imagen única', 'Carrusel']} /></Select></Field>
          <div><h3>Fotos de la propiedad</h3><div className="image-options">{property?.images.map(src => <button type="button" aria-label={'Seleccionar foto ' + (property.images.indexOf(src) + 1)} aria-pressed={draft.images.includes(src)} onClick={() => { update({ images: draft.format === 'Imagen única' ? [src] : draft.images.includes(src) ? draft.images.filter(image => image !== src) : [...draft.images, src] }); setImageIndex(0) }} key={src}><img src={src} alt="" />{draft.images.includes(src) && <Check size={15} />}</button>)}</div></div>
          <Field label="Título"><Input maxLength={90} value={draft.title} onChange={event => update({ title: event.target.value })} /></Field>
          <Field label="Texto principal"><textarea className="input" rows={4} value={draft.text} onChange={event => update({ text: event.target.value })} /></Field>
          <Field label="Llamada a la acción"><Select value={draft.cta} onChange={event => update({ cta: event.target.value })}><Options items={ctas} /></Select></Field></div>
          <div className="stack"><Segmented items={draft.placements.some(item => item.startsWith('Instagram')) ? ['Facebook', 'Instagram'] : ['Facebook']} value={draft.placements.some(item => item.startsWith('Instagram')) ? preview : 'Facebook'} set={setPreview} /><div className="ad-preview">
            <header><span className="metric-icon blue"><Eye size={16} /></span><div><strong>{page?.name || 'Página de Facebook'}</strong><small>Publicidad · {draft.placements.some(item => item.startsWith('Instagram')) ? preview : 'Facebook'}</small></div></header>
            <p>{draft.text}</p>
            {draft.images.length ? <div className="ad-image"><img src={draft.images[imageIndex] || draft.images[0]} alt="Vista previa del anuncio" />{draft.images.length > 1 && <div><button type="button" aria-label="Foto anterior" onClick={() => setImageIndex((imageIndex + draft.images.length - 1) % draft.images.length)}><ChevronLeft size={19} /></button><button type="button" aria-label="Siguiente foto" onClick={() => setImageIndex((imageIndex + 1) % draft.images.length)}><ChevronRight size={19} /></button></div>}</div> : <div className="image-placeholder"><Image size={30} /></div>}
            <footer><strong>{draft.title}</strong><span className="subtle-pill">{draft.cta}</span></footer>
          </div></div>
        </div>}
        {step === 5 && <div className="stack">
          <Field label="Nombre de la campaña"><Input value={draft.name} onChange={event => update({ name: event.target.value })} /></Field>
          <Details items={[
            { label: 'Objetivo', value: draft.objective }, { label: 'Propiedad', value: property?.name ?? '—' },
            { label: 'Destino', value: targetLabel + ' · ' + destinationValue }, { label: 'Página', value: pageName(draft.pageId) },
            { label: 'Cuenta', value: accountName(draft.accountId) }, { label: 'Presupuesto', value: money(draft.budget) + ' MXN · ' + draft.budgetType },
            { label: 'Creatividad', value: draft.title + ' · ' + draft.format + ' · ' + draft.cta }, { label: 'Entrega', value: draft.country + ' · Vivienda · ' + draft.placements.join(', ') },
            { label: 'Calendario', value: draft.start + (draft.end ? ' a ' + draft.end : ' · Sin fecha de fin') },
          ]} /><Info>La campaña quedará disponible en el listado y en el detalle de la propiedad.</Info>
        </div>}
        {showErrors && invalid[step] && <Info tone="red">{invalid[step]}</Info>}
        <footer className="wizard-footer"><Button onClick={() => { setStep(step - 1); setShowErrors(false) }} disabled={!step}><ArrowLeft size={16} /> Atrás</Button>
          {step < 5 ? <Button kind="primary" onClick={next}>Continuar <ArrowRight size={16} /></Button> :
            <div className="row-actions">{existing && existing.status !== 'Borrador'
              ? <Button kind="primary" onClick={() => save(existing.status, true)}><Wallet size={15} /> Guardar cambios</Button>
              : <><Button onClick={() => save('Borrador', false)}>Guardar borrador</Button><Button kind="primary" onClick={() => save('Creada en pausa', true)}><Plus size={16} /> Crear en pausa</Button></>}</div>}
        </footer>
      </Panel>
    </div>
  </div>
}

export const newCampaignLink = (id: string) => wizardRoot + '?propiedad=' + id
