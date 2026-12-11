import type { Ad, AdSet, Campaign, CampaignStatus, Channel, CommercialStatus, Creative, DailyStat, InstantForm, Landing, Objective, Property, Prospect, Rule, Subscription } from '../types'

export const office = 'Realty Experts Polanco'
export const demoDay = '2026-12-10'
export const shiftDay = (day: string, amount: number) => {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}
export const employees = [
  { id: 'e1', name: 'Mariana Torres', initials: 'MT', color: 'rose', role: 'Asesora inmobiliaria' },
  { id: 'e2', name: 'Diego Ramírez', initials: 'DR', color: 'blue', role: 'Asesor inmobiliario' },
  { id: 'e3', name: 'Valeria Cruz', initials: 'VC', color: 'purple', role: 'Asesora inmobiliaria' },
  { id: 'e4', name: 'Andrés Medina', initials: 'AM', color: 'green', role: 'Coordinador comercial' },
]
export const portfolios = [
  { id: 'b1', name: 'Realty Experts México' },
  { id: 'b2', name: 'Realty Experts Residencial' },
]
export const accounts = [
  { id: 'a1', name: 'Realty Experts Polanco', reference: '··· 4028', portfolioId: 'b1' },
  { id: 'a2', name: 'Realty Experts Residencial', reference: '··· 8715', portfolioId: 'b2' },
]
export const pages = [
  { id: 'fb1', name: 'Realty Experts Polanco', portfolioId: 'b1', post: 'Descubre espacios para vivir la ciudad a tu ritmo.' },
  { id: 'fb2', name: 'Realty Experts Residencial', portfolioId: 'b2', post: 'Una nueva forma de llegar a casa. Conoce nuestro catálogo.' },
]
export const channels: Channel[] = ['Meta Ads', 'Página web', 'Landings', 'WhatsApp', 'Otros canales']
export const channelColors = ['#d52246', '#536bec', '#92a1f5', '#199c77', '#a0a7b5']
export const commercialStatuses: CommercialStatus[] = ['Nuevo', 'Contactado', 'En seguimiento', 'Calificado', 'Visita agendada', 'Operación cerrada', 'Archivado']
export const campaignStatuses: CampaignStatus[] = ['Activa', 'Pausada', 'Borrador', 'Creada en pausa', 'En revisión', 'Requiere atención', 'Finalizada']
export const objectives: Objective[] = ['Tráfico a propiedad', 'Formulario instantáneo', 'Prospectos en landing', 'Conversaciones por WhatsApp']
export const placements = ['Facebook Feed', 'Instagram Feed', 'Instagram Stories', 'Facebook Marketplace']
export const photo = (name: string) => import.meta.env.BASE_URL + 'properties/' + name + '.webp'
export const properties: Property[] = [
  { id: 'p1', ref: 'POL-DV-01', name: 'Residencia Ámsterdam', location: 'Polanco, Ciudad de México', kind: 'Departamento', price: 12900000, beds: 3, baths: 3, area: 184, status: 'En venta', employee: 'e1', images: ['polanco-sala', 'polanco-estancia', 'cocina-madera'].map(photo) },
  { id: 'p2', ref: 'POL-DV-02', name: 'Penthouse Masaryk', location: 'Polanco, Ciudad de México', kind: 'Departamento', price: 18500000, beds: 3, baths: 4, area: 232, status: 'En venta', employee: 'e2', images: ['masaryk-terraza', 'terraza-ciudad', 'recamara-nogal'].map(photo) },
  { id: 'p3', ref: 'CON-DV-03', name: 'Loft Parque México', location: 'Condesa, Ciudad de México', kind: 'Departamento', price: 6400000, beds: 2, baths: 2, area: 106, status: 'En venta', employee: 'e3', images: ['condesa-loft', 'recamara-nogal', 'polanco-estancia'].map(photo) },
  { id: 'p4', ref: 'LOM-CV-04', name: 'Casa Sierra Gorda', location: 'Lomas de Chapultepec, CDMX', kind: 'Casa', price: 22800000, beds: 4, baths: 4, area: 340, status: 'En venta', employee: 'e4', images: ['sierra-fachada', 'cocina-madera'].map(photo) },
  { id: 'p5', ref: 'ROM-DR-05', name: 'Apartamento Colima', location: 'Roma Norte, Ciudad de México', kind: 'Departamento', price: 42000, beds: 2, baths: 2, area: 118, status: 'En renta', employee: 'e1', images: ['colima-apartamento', 'polanco-estancia'].map(photo) },
  { id: 'p6', ref: 'SFE-OV-06', name: 'Oficina Corporativa Santa Fe', location: 'Santa Fe, Ciudad de México', kind: 'Oficina', price: 8700000, beds: 0, baths: 2, area: 152, status: 'En venta', employee: 'e2', images: ['santa-fe-oficina'].map(photo) },
  { id: 'p7', ref: 'PED-CV-07', name: 'Casa Jardines del Pedregal', location: 'Álvaro Obregón, Ciudad de México', kind: 'Casa', price: 16500000, beds: 4, baths: 3, area: 290, status: 'Reservada', employee: 'e3', images: ['pedregal-jardin', 'recamara-nogal'].map(photo) },
  { id: 'p8', ref: 'NAP-DV-08', name: 'Suite Parque Nápoles', location: 'Nápoles, Ciudad de México', kind: 'Departamento', price: 4800000, beds: 2, baths: 2, area: 86, status: 'En venta', employee: 'e4', images: ['napoles-suite', 'cocina-madera'].map(photo) },
]
export const findProperty = (id?: string) => properties.find(property => property.id === id)
export const propertyUrl = (id: string) => 'https://realtyexperts.example/p/' + (findProperty(id)?.ref.toLowerCase() || id)
export const findEmployee = (id: string) => employees.find(employee => employee.id === id)
export const employeeName = (id: string) => findEmployee(id)?.name ?? 'Sin asignar'
export const pageName = (id?: string) => pages.find(page => page.id === id)?.name ?? '—'
export const accountName = (id: string) => accounts.find(account => account.id === id)?.name ?? '—'
export const landingUrl = (landing: Landing) => landing.type === 'Propiedad' ? propertyUrl(landing.propertyId) : 'https://realtyexperts.example/oficina/polanco'

export const initialLandings: Landing[] = [
  { id: 'l1', propertyId: 'p1', name: 'Residencia Ámsterdam', type: 'Propiedad', published: true, template: 'Galería editorial', visits: 1668, conversions: 42 },
  { id: 'l2', propertyId: 'p2', name: 'Penthouse Masaryk', type: 'Propiedad', published: true, template: 'Clásica', visits: 1086, conversions: 25 },
  { id: 'l3', propertyId: 'p3', name: 'Loft Parque México', type: 'Propiedad', published: false, template: 'Esencial', visits: 0, conversions: 0 },
  { id: 'l4', propertyId: 'p5', name: 'Apartamento Colima', type: 'Propiedad', published: true, template: 'Esencial', visits: 614, conversions: 17 },
  { id: 'l5', propertyId: '', name: office, type: 'Oficina', published: true, template: 'Clásica', visits: 2275, conversions: 38 },
]
export const initialCreatives: Creative[] = properties.slice(0, 6).map((property, i) => ({
  id: 'cr' + (i + 1), propertyId: property.id, name: property.name + ' · ' + (i % 2 ? 'Ficha' : 'Galería'),
  format: i % 2 ? 'Imagen única' : 'Carrusel', images: i % 2 ? property.images.slice(0, 1) : property.images,
  title: 'Conoce ' + property.name, text: 'Descubre los espacios, la ubicación y todos los detalles. Agenda una visita con nuestro equipo.',
}))
const seeds: [string, string, CampaignStatus, Objective, number][] = [
  ['Residencia Ámsterdam · Prospectos', 'p1', 'Activa', objectives[1], 850],
  ['Residencia Ámsterdam · Landing', 'p1', 'Activa', objectives[2], 520],
  ['Penthouse Masaryk · Captación', 'p2', 'Activa', objectives[1], 690],
  ['Condesa · Parque México', 'p3', 'Pausada', objectives[0], 380],
  ['Casa Sierra Gorda · WhatsApp', 'p4', 'Activa', objectives[3], 420],
  ['Apartamento Colima · Landing', 'p5', 'Activa', objectives[2], 350],
  ['Santa Fe · Oficinas en venta', 'p6', 'Requiere atención', objectives[0], 300],
  ['Jardines del Pedregal · Visitas', 'p7', 'En revisión', objectives[1], 480],
  ['Suite Parque Nápoles · Tráfico', 'p8', 'Finalizada', objectives[0], 260],
  ['Polanco · Próximo lanzamiento', 'p2', 'Borrador', objectives[0], 450],
]
export const initialCampaigns: Campaign[] = seeds.map(([name, propertyId, status, objective, budget], i) => {
  const created = i < 7 ? shiftDay(demoDay, -150 + i * 2) : shiftDay(demoDay, i === 8 ? -75 : -5)
  const property = findProperty(propertyId)!
  const secondary = i === 4 || i === 6 || i === 8
  return {
    id: 'c' + (i + 1), name, propertyId, status, objective, budget, budgetType: 'Diario', accountId: secondary ? 'a2' : 'a1', pageId: secondary ? 'fb2' : 'fb1',
    created, start: created, end: i === 8 ? '2026-11-24' : '', country: 'México', placements: i < 5 ? placements.slice(0, 3) : placements.slice(0, 2),
    destination: objective === objectives[1] ? 'Formulario instantáneo' : objective === objectives[2] ? 'Landing personalizada' : objective === objectives[3] ? 'WhatsApp' : 'Ficha pública',
    formId: i === 0 ? 'f1' : i === 2 ? 'f2' : i === 7 ? 'f5' : '', creativeId: initialCreatives.find(creative => creative.propertyId === propertyId)?.id || '',
    title: 'Conoce ' + property.name, text: 'Explora la propiedad y agenda una visita con Realty Experts.', cta: 'Más información',
    format: i % 2 ? 'Carrusel' : 'Imagen única', images: i % 2 ? property.images : property.images.slice(0, 1),
  }
})
export const initialSets: AdSet[] = initialCampaigns.flatMap((campaign, i) => Array.from({ length: i < 5 ? 2 : 1 }, (_, j) => ({
  id: 's' + (i + 1) + '-' + (j + 1), campaignId: campaign.id, name: j ? 'Instagram · Descubrimiento' : 'Facebook · Propiedad',
  placement: placements[j], active: campaign.status === 'Activa',
})))
export const initialAds: Ad[] = initialSets.flatMap((set, index) => {
  const campaign = initialCampaigns.find(item => item.id === set.campaignId)!
  return Array.from({ length: index < 5 ? 2 : 1 }, (_, j) => ({
    id: set.id + '-ad' + (j + 1), setId: set.id, campaignId: campaign.id, name: j ? 'Variante · Detalles' : 'Principal · Presentación',
    image: campaign.images[j] ?? campaign.images[0], active: set.active,
  }))
})

export const initialForms: InstantForm[] = [
  ['Visita · Residencia Ámsterdam', 'fb1', 'p1', 'e1'],
  ['Información · Penthouse Masaryk', 'fb1', 'p2', 'e2'],
  ['Catálogo residencial', 'fb2', '', ''],
  ['Contacto · Oficina Polanco', 'fb2', '', ''],
  ['Visita · Jardines del Pedregal', 'fb1', 'p7', 'e3'],
].map(([name, pageId, propertyId, employee], i) => ({
  id: 'f' + (i + 1), name, pageId, propertyId, employee, capture: i < 3,
  publication: 'Importado de Meta', destination: employee ? 'Empleado específico' : i === 2 ? 'Distribución automática' : 'Bandeja de oficina',
  title: 'Solicita más información', description: 'Déjanos tus datos y un asesor de nuestra oficina se pondrá en contacto.',
  contactFields: ['Nombre completo', 'Correo electrónico', 'Teléfono'],
  questions: ['¿Qué deseas hacer?', '¿Cuándo planeas tomar una decisión?'],
  privacy: 'https://realtyexperts.example/privacidad', thanks: 'Gracias por tu interés. Te contactaremos pronto.', cta: 'Ver propiedad',
}))
const names = ['Camila Hernández', 'Mateo López', 'Sofía Jiménez', 'Emilio García', 'Isabella Flores', 'Leonardo Ruiz', 'Lucía Martínez', 'Nicolás Herrera', 'Valentina Díaz', 'Gabriel Ortega', 'Renata Silva', 'Daniel Salazar', 'Ana Aguilar', 'Pablo Reyes', 'Elena Morales', 'Sebastián Vega', 'Paula Reyes', 'Miguel Serrano', 'Sara Romero', 'Javier Soto', 'Julia Navarro', 'Luis Castillo', 'Laura Mendoza', 'Carlos Santos', 'Alma Rivera']
export const initialProspects: Prospect[] = names.map((name, i) => {
  const meta = i % 5 < 2
  const fallbackChannel = channels[1 + (i % 4)]
  const campaign = i % 5 === 0 ? initialCampaigns[0] : initialCampaigns[2]
  const formId = meta ? campaign.formId : undefined
  const recovery = meta ? i === 15 ? 'Error' : i === 20 ? 'Pendiente' : 'Recuperado' : undefined
  const day = shiftDay(demoDay, -Math.floor(i * 1.13 / 2))
  return {
    id: 'lead' + (i + 1), name, email: 'prospecto' + (i + 1) + '@example.com', phone: '+52 55 0000 ' + String(101 + i).padStart(4, '0'),
    channel: meta ? 'Meta Ads' : fallbackChannel, propertyId: meta ? campaign.propertyId : properties[i % properties.length].id,
    employee: i % 4 === 2 || (recovery && recovery !== 'Recuperado') ? '' : meta ? initialForms.find(form => form.id === formId)?.employee ?? '' : employees[i % 4].id,
    status: commercialStatuses[i < 4 || recovery === 'Pendiente' || recovery === 'Error' ? 0 : i % 6],
    priority: i % 5 === 0 || i % 7 === 0, received: day + 'T' + String(16 - (i % 5)).padStart(2, '0') + ':30:00Z',
    formId, campaignId: meta ? campaign.id : undefined, adId: meta && i % 3 === 0 ? initialAds.find(ad => ad.campaignId === campaign.id)?.id : undefined, pageId: meta ? campaign.pageId : undefined,
    recovery, origin: meta ? i % 3 === 0 ? 'Reconciliación' : 'Webhook' : undefined,
    submitted: meta ? day + 'T09:56:00Z' : undefined, recoveredAt: recovery === 'Recuperado' ? day + 'T17:05:00Z' : undefined,
    answers: recovery === 'Recuperado' ? [['¿Qué deseas hacer?', i % 2 ? 'Recibir información' : 'Agendar una visita'], ['¿Cuándo planeas tomar una decisión?', 'En los próximos 3 meses']] : [],
    notes: i === 0 ? ['Prefiere atención por WhatsApp durante la tarde.'] : [], activity: ['Prospecto recibido por ' + (meta ? 'Meta Ads' : fallbackChannel)],
  }
})

export const initialRules: Rule[] = [
  { id: 'r1', name: 'Visitas en Residencia Ámsterdam', event: 'Prospecto recibido', condition: 'Formulario Visita · Residencia Ámsterdam', action: 'Asignar a Mariana Torres', active: true },
  { id: 'r2', name: 'Distribución de oficina', event: 'Prospecto recibido', condition: 'Sin empleado responsable', action: 'Distribuir entre empleados disponibles', active: true },
  { id: 'r3', name: 'Responsable de propiedad', event: 'Prospecto recibido', condition: 'Propiedad asociada disponible', action: 'Asignar al agente de la propiedad', active: false },
  { id: 'r4', name: 'Aviso al responsable', event: 'Prospecto asignado', condition: 'Cualquier canal', action: 'Registrar aviso para el responsable', active: true },
  { id: 'r5', name: 'Prospectos sin contactar', event: 'Sin contacto', condition: 'Transcurridas 24 horas', action: 'Mostrar alerta comercial', active: true },
  { id: 'r6', name: 'Interrupción de recepción', event: 'Error de recepción', condition: 'Cualquier formulario activo', action: 'Mostrar alerta de integración', active: true },
  { id: 'r7', name: 'Costo por lead elevado', event: 'Métrica publicitaria actualizada', condition: 'CPL superior a $300 MXN', action: 'Mostrar alerta de presupuesto', active: false },
]
export const initialSubscriptions: Record<string, Subscription> = {
  fb1: { active: true, checked: '10 dic 2026, 09:30', lastEvent: '10 dic 2026, 10:30' },
  fb2: { active: false, checked: '9 dic 2026, 16:00', lastEvent: '8 dic 2026, 11:24' },
}

export const metrics: DailyStat[] = Array.from({ length: 90 }, (_, dayIndex) => {
  const date = shiftDay(demoDay, dayIndex - 89)
  const growth = [0.61, 0.59, 0.71, 0.63, 0.82, 0.94, 0.81, 1.04, 1.16, 0.99, 1.18, 1.36, 1.23][Math.floor(dayIndex / 7)]
  return initialCampaigns.flatMap((campaign, i) => {
    if (i === 7 || i === 9 || date < campaign.start || (campaign.end && date > campaign.end)) return []
    const wave = growth * (0.85 + ((dayIndex * 17 + i * 13) % 19) / 38)
    const spend = Math.round([388, 221, 275, 119, 160, 115, 48, 0, 71][i] * wave)
    const impressions = Math.round(spend * (41 + (i * 7) % 19))
    const clicks = Math.round(impressions * (0.013 + (i % 4) * 0.003))
    const meta = i === 6 ? 0 : Math.floor(spend / (112 + i * 9) + ((dayIndex + i) % 5) / 6)
    const crm = Math.max(0, meta - ((dayIndex + i) % 5 === 0 ? 1 : 0))
    const contacted = Math.max(0, crm - ((dayIndex + i * 2) % 4 === 0 ? 1 : 0))
    const qualified = Math.max(0, contacted - ((dayIndex + i) % 3 ? 1 : 0))
    const visits = qualified && (dayIndex + i) % 3 === 0 ? 1 : 0
    const sales = visits && (dayIndex + i * 3) % 11 === 0 ? 1 : 0
    return [{ date, campaignId: campaign.id, spend, impressions, clicks, meta, crm, contacted, qualified, visits, sales }]
  })
}).flat()

export const otherChannelHistory = Array.from({ length: 90 }, (_, i) => {
  const week = Math.floor(i / 7)
  const curve = [0, 1, 2, 1, 3, 4, 3, 5, 7, 5, 8, 10, 9][week]
  return { date: shiftDay(demoDay, i - 89), values: [0, 2 + Math.round(curve / 4) + i % 2, 1 + Math.floor(curve / 4) + (i + 1) % 2, 1 + Math.floor(curve / 6) + (i % 3 === 0 ? 1 : 0), i % 3 === 0 ? 1 : 0] }
})
