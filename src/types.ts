export type CampaignStatus = 'Activa' | 'Pausada' | 'Borrador' | 'Creada en pausa' | 'En revisión' | 'Requiere atención' | 'Finalizada'
export type Objective = 'Tráfico a propiedad' | 'Formulario instantáneo' | 'Prospectos en landing' | 'Conversaciones por WhatsApp'
export type Channel = 'Meta Ads' | 'Página web' | 'Landings' | 'WhatsApp' | 'Otros canales'
export type CommercialStatus = 'Nuevo' | 'Contactado' | 'En seguimiento' | 'Calificado' | 'Visita agendada' | 'Operación cerrada' | 'Archivado'
export type Recovery = 'Recuperado' | 'Pendiente' | 'Error'
export type Destination = 'Ficha pública' | 'Landing personalizada' | 'Formulario instantáneo' | 'WhatsApp'
export type CaptureDestination = 'Bandeja de oficina' | 'Empleado específico' | 'Distribución automática'

export interface Property {
  id: string
  ref: string
  name: string
  location: string
  kind: string
  price: number
  beds: number
  baths: number
  area: number
  status: string
  employee: string
  images: string[]
}

export interface Campaign {
  id: string
  name: string
  status: CampaignStatus
  objective: Objective
  propertyId: string
  budget: number
  budgetType: 'Diario' | 'Total'
  accountId: string
  pageId: string
  created: string
  start: string
  end: string
  country: string
  placements: string[]
  destination: Destination
  landingId?: string
  formId: string
  creativeId: string
  title: string
  text: string
  cta: string
  format: 'Imagen única' | 'Carrusel'
  images: string[]
}

export interface AdSet {
  id: string
  campaignId: string
  name: string
  placement: string
  active: boolean
}

export interface Ad {
  id: string
  campaignId: string
  setId: string
  name: string
  image: string
  active: boolean
}

export interface InstantForm {
  id: string
  name: string
  pageId: string
  propertyId: string
  capture: boolean
  publication: 'Importado de Meta' | 'Borrador' | 'Demostración'
  destination: CaptureDestination
  employee: string
  contactFields: string[]
  questions: string[]
  title: string
  description: string
  privacy: string
  thanks: string
  cta: string
}

export interface Prospect {
  id: string
  name: string
  email: string
  phone: string
  channel: Channel
  propertyId: string
  employee: string
  status: CommercialStatus
  priority: boolean
  received: string
  formId?: string
  campaignId?: string
  adId?: string
  pageId?: string
  recovery?: Recovery
  origin?: 'Webhook' | 'Reconciliación'
  submitted?: string
  recoveredAt?: string
  answers: [string, string][]
  notes: string[]
  activity: string[]
  visit?: string
}

export interface Landing {
  id: string
  propertyId: string
  name: string
  type: 'Propiedad' | 'Oficina'
  published: boolean
  template: string
  visits: number
  conversions: number
}

export interface Creative {
  id: string
  propertyId: string
  name: string
  format: Campaign['format']
  images: string[]
  title: string
  text: string
}

export interface Rule {
  id: string
  name: string
  event: string
  condition: string
  action: string
  active: boolean
}

export interface Stat {
  spend: number
  impressions: number
  clicks: number
  meta: number
  crm: number
  contacted: number
  qualified: number
  visits: number
  sales: number
}

export interface DailyStat extends Stat {
  date: string
  campaignId: string
}

export interface Subscription {
  active: boolean
  checked: string
  lastEvent: string
}
