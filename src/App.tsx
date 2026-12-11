import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/layout'
import { ButtonLink, EmptyState } from './components/ui'
import { StoreProvider } from './data/store'
import Dashboard from './pages/Dashboard'
import { CampaignDetail, Campaigns } from './pages/Campaigns'
import { FormDetail, FormEditor, Forms } from './pages/Forms'
import { Integrations, MetaSettings, Tracking } from './pages/Integration'
import { Landings, PublicPreview, Studio } from './pages/Landings'
import { MetaLayout, Performance } from './pages/MetaOverview'
import { Inbox, MetaLeads } from './pages/Prospects'
import { Properties, PropertyDetail } from './pages/Properties'
import { Automations, Creatives } from './pages/Resources'
import { Wizard } from './pages/Wizard'

const Router = import.meta.env.MODE === 'github-pages' ? HashRouter : BrowserRouter

export default function App() {
  return <Router><StoreProvider><Routes><Route element={<Shell />}>
    <Route index element={<Dashboard />} />
    <Route path="propiedades" element={<Properties />} />
    <Route path="propiedades/:propertyId" element={<PropertyDetail />} />
    <Route path="propiedades/:propertyId/marketing" element={<PropertyDetail marketing />} />
    <Route path="bandeja" element={<Inbox />} />
    <Route path="mensajes" element={<Inbox key="messages" mode="messages" />} />
    <Route path="seguimiento" element={<Inbox key="follow" mode="follow" />} />
    <Route path="contactos" element={<Inbox key="contacts" mode="contacts" />} />
    <Route path="marketing/meta" element={<MetaLayout />}>
      <Route index element={<Performance />} />
      <Route path="campanas" element={<Campaigns />} />
      <Route path="campanas/:campaignId" element={<CampaignDetail />} />
      <Route path="campanas/:campaignId/conjuntos" element={<CampaignDetail tab="conjuntos" />} />
      <Route path="campanas/:campaignId/anuncios" element={<CampaignDetail tab="anuncios" />} />
      <Route path="campanas/:campaignId/rendimiento" element={<CampaignDetail tab="rendimiento" />} />
      <Route path="campanas/:campaignId/prospectos" element={<CampaignDetail tab="prospectos" />} />
      <Route path="campanas/:campaignId/configuracion" element={<CampaignDetail tab="configuracion" />} />
      <Route path="formularios" element={<Forms />} />
      <Route path="formularios/nuevo" element={<FormEditor />} />
      <Route path="formularios/:formId" element={<FormDetail />} />
      <Route path="leads" element={<MetaLeads />} />
      <Route path="creatividades" element={<Creatives />} />
      <Route path="automatizaciones" element={<Automations />} />
    </Route>
    <Route path="marketing/meta/configuracion" element={<MetaSettings />} />
    <Route path="marketing/meta/campanas/nueva" element={<Wizard />} />
    <Route path="marketing/meta/campanas/:campaignId/editar" element={<Wizard />} />
    <Route path="marketing/landings" element={<Landings />} />
    <Route path="marketing/landings/studio/:propertyId" element={<Studio />} />
    <Route path="marketing/medicion" element={<Tracking />} />
    <Route path="vista/:propertyId" element={<PublicPreview />} />
    <Route path="administracion/integraciones" element={<Integrations />} />
    <Route path="*" element={<div className="page"><EmptyState title="Página no encontrada" description="Abre el panel general para continuar."><ButtonLink to="/" kind="primary">Ir al dashboard</ButtonLink></EmptyState></div>} />
  </Route></Routes></StoreProvider></Router>
}
