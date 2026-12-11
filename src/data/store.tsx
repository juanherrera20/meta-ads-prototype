import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type { Ad, AdSet, Campaign, Creative, InstantForm, Landing, Prospect, Rule, Subscription } from '../types'
import { demoDay, employees, initialAds, initialCampaigns, initialCreatives, initialForms, initialLandings, initialProspects, initialRules, initialSets, initialSubscriptions, pageName } from './mock'
import { timeLabel } from './metrics'

interface Integration {
  connected: boolean
  accounts: string[]
  pages: string[]
  sync: string
}
interface Tracking {
  dataset: string
  domain: string
  landings: string[]
  events: string[]
  lastTest: string
}
interface Data {
  campaigns: Campaign[]
  sets: AdSet[]
  ads: Ad[]
  prospects: Prospect[]
  forms: InstantForm[]
  landings: Landing[]
  creatives: Creative[]
  rules: Rule[]
  subscriptions: Record<string, Subscription>
  integration: Integration
  tracking: Tracking
}
interface Store {
  data: Data
  setData: Dispatch<SetStateAction<Data>>
  notice: string
  notify: (message: string) => void
  sync: () => void
  updateProspect: (id: string, changes: Partial<Prospect>, activity?: string) => void
  simulate: (formId: string) => string | null
  saveCampaign: (campaign: Campaign, generate: boolean) => void
}
const defaultData: Data = {
  campaigns: initialCampaigns, sets: initialSets, ads: initialAds, prospects: initialProspects,
  forms: initialForms, landings: initialLandings, creatives: initialCreatives, rules: initialRules, subscriptions: initialSubscriptions,
  integration: { connected: true, accounts: ['a1', 'a2'], pages: ['fb1', 'fb2'], sync: '2026-12-10T16:30:00Z' },
  tracking: { dataset: 'Polanco web · Demostración', domain: 'realtyexperts.example', landings: ['l1', 'l2'], events: ['PageView', 'ViewContent', 'Lead'], lastTest: '' },
}
const key = 'betterbroker-prototype-v1'
const Context = createContext<Store | null>(null)
export const newId = (prefix: string) => prefix + '-' + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36))

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? { ...defaultData, ...JSON.parse(saved) } : defaultData
    } catch {
      return defaultData
    }
  })
  const [toast, setToast] = useState({ message: '', id: 0 })
  const notify = (message: string) => setToast(previous => ({ message, id: previous.id + 1 }))
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* The demo works without storage. */ }
  }, [data])
  useEffect(() => {
    if (!toast.message) return
    const timer = window.setTimeout(() => setToast(previous => ({ ...previous, message: '' })), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])
  const sync = () => {
    if (!data.integration.connected) {
      notify('Conecta Meta en la configuración para simular la sincronización.')
      return
    }
    setData(previous => ({ ...previous, integration: { ...previous.integration, sync: new Date().toISOString() } }))
    notify('Sincronización simulada completada.')
  }
  const updateProspect = (id: string, changes: Partial<Prospect>, activity?: string) => {
    setData(previous => ({ ...previous, prospects: previous.prospects.map(lead => lead.id === id ? { ...lead, ...changes, activity: activity ? [activity, ...lead.activity] : lead.activity } : lead) }))
  }
  const simulate = (formId: string) => {
    const form = data.forms.find(item => item.id === formId)
    if (!form?.capture || !data.integration.connected || !data.integration.pages.includes(form.pageId) || !data.subscriptions[form.pageId]?.active) {
      notify('Activa la captura y comprueba la suscripción de ' + pageName(form?.pageId) + ' para simular la recepción.')
      return null
    }
    const count = data.prospects.filter(lead => lead.id.startsWith('demo-')).length + 1
    const campaign = data.campaigns.find(item => item.formId === formId && item.status === 'Activa')
    const ad = data.ads.find(item => item.campaignId === campaign?.id && item.active)
    const id = newId('demo')
    const stamp = demoDay + 'T22:00:00Z'
    const employee = form.destination === 'Empleado específico' ? form.employee : form.destination === 'Distribución automática' ? employees[(count - 1) % employees.length].id : ''
    const lead: Prospect = {
      id, name: ['Alex Ríos', 'Mónica Robles', 'Elías Luna', 'Diana Campos'][(count - 1) % 4] + (count > 4 ? ' · ' + count : ''),
      email: 'demo' + count + '@example.com', phone: '+52 55 0000 ' + String(200 + count).padStart(4, '0'), channel: 'Meta Ads', propertyId: form.propertyId || campaign?.propertyId || '', employee,
      status: 'Nuevo', priority: true, received: stamp, submitted: stamp, recoveredAt: stamp, formId, campaignId: campaign?.id, adId: ad?.id, pageId: form.pageId,
      recovery: 'Recuperado', origin: 'Webhook', answers: form.questions.map(question => [question, /cuándo/i.test(question) ? 'En los próximos 3 meses' : 'Me interesa agendar una visita']),
      notes: [], activity: ['Prospecto incorporado a la bandeja de entrada', 'Evento de recepción simulado'],
    }
    setData(previous => ({
      ...previous, prospects: [lead, ...previous.prospects],
      subscriptions: { ...previous.subscriptions, [form.pageId]: { ...previous.subscriptions[form.pageId], lastEvent: timeLabel(stamp) } },
    }))
    notify('Prospecto de prueba recibido en la bandeja.')
    return id
  }
  const saveCampaign = (campaign: Campaign, generate: boolean) => {
    setData(previous => {
      const original = previous.campaigns.find(item => item.id === campaign.id)
      const hasSet = previous.sets.some(item => item.campaignId === campaign.id)
      const set: AdSet = { id: campaign.id + '-set', campaignId: campaign.id, name: 'Conjunto principal', placement: campaign.placements[0] || 'Facebook Feed', active: false }
      const ad: Ad = { id: campaign.id + '-ad', campaignId: campaign.id, setId: set.id, name: campaign.title || 'Anuncio principal', image: campaign.images[0] || '', active: false }
      const primary = previous.ads.find(item => item.campaignId === campaign.id)
      const editedAds = original && primary && (campaign.images[0] !== original.images[0] || campaign.title !== original.title)
        ? previous.ads.map(item => item.id === primary.id ? { ...item, image: ad.image, name: ad.name } : item)
        : previous.ads
      return {
        ...previous, campaigns: original ? previous.campaigns.map(item => item.id === campaign.id ? campaign : item) : [campaign, ...previous.campaigns],
        sets: generate && !hasSet ? [...previous.sets, set] : previous.sets,
        ads: generate && !hasSet ? [...editedAds, ad] : editedAds,
      }
    })
  }
  return <Context.Provider value={{ data, setData, notice: toast.message, notify, sync, updateProspect, simulate, saveCampaign }}>{children}</Context.Provider>
}
export function useStore() {
  const store = useContext(Context)
  if (!store) throw new Error('StoreProvider requerido')
  return store
}
