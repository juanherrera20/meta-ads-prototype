import { Activity, ArrowUpRight, Bell, Building2, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Command, Contact, Globe2, House, Inbox, LayoutDashboard, Megaphone, Menu as MenuIcon, MessageSquare, PanelTop, Search, Settings2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { office, properties } from '../data/mock'
import { useStore } from '../data/store'
import { Avatar, Button, Dialog, EmptyState, matches, SearchInput } from './ui'

const main = [
  { to: '/', title: 'Dashboard', icon: LayoutDashboard },
  { to: '/propiedades', title: 'Propiedades', icon: Building2 },
  { to: '/bandeja', title: 'Bandeja de entrada', icon: Inbox },
  { to: '/mensajes', title: 'Mensajes', icon: MessageSquare },
  { to: '/seguimiento', title: 'Seguimiento', icon: CheckCircle2 },
  { to: '/contactos', title: 'Contactos', icon: Contact },
]
const marketing = [
  { to: '/marketing/meta', title: 'Meta Ads', icon: Megaphone },
  { to: '/marketing/landings', title: 'Landings', icon: PanelTop },
  { to: '/marketing/medicion', title: 'Medición y conversiones', icon: Activity },
]
const admin = [{ to: '/administracion/integraciones', title: 'Integraciones', icon: Settings2 }]
const nav = [...main, ...marketing, ...admin]
const crumbs: Record<string, string> = { campanas: 'Campañas', formularios: 'Formularios', leads: 'Leads', creatividades: 'Creatividades', automatizaciones: 'Automatizaciones', configuracion: 'Configuración', nueva: 'Crear campaña', nuevo: 'Crear formulario', studio: 'Studio', marketing: 'Marketing', anuncios: 'Anuncios', rendimiento: 'Rendimiento', conjuntos: 'Conjuntos de anuncios' }

export function Shell() {
  const location = useLocation()
  const { data, notice } = useStore()
  const [dialog, setDialog] = useState('')
  const [query, setQuery] = useState('')
  const [sidebar, setSidebar] = useState(false)
  const [workspace, setWorkspace] = useState(false)
  const [notificationsRead, setNotificationsRead] = useState(false)
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setDialog('search')
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  const pathname = location.pathname
  const match = nav.find(item => item.to !== '/' && (pathname === item.to || pathname.startsWith(item.to + '/'))) ?? main[0]
  const section = marketing.includes(match) ? 'Marketing' : admin.includes(match) ? 'Administración' : 'Espacio de trabajo'
  const labels = pathname.slice(match.to.length).split('/').filter(Boolean).map(segment => crumbs[segment]).filter(Boolean)
  const results = [
    ...nav.map(item => ({ label: item.title, detail: 'Módulo', url: item.to })),
    ...properties.map(property => ({ label: property.name, detail: property.ref, url: '/propiedades/' + property.id })),
    ...data.campaigns.map(item => ({ label: item.name, detail: 'Campaña', url: '/marketing/meta/campanas/' + item.id })),
    ...data.prospects.filter(lead => !lead.recovery || lead.recovery === 'Recuperado').map(item => ({ label: item.name, detail: 'Prospecto', url: '/bandeja?lead=' + item.id })),
  ].filter(item => matches(query, item.label, item.detail)).slice(0, 8)
  const group = (title: string, items: typeof nav) => <div className="sidebar-group"><div className="sidebar-label">{title}</div>{items.map(({ to, title: label, icon: Icon }) => <NavLink key={to} end={to === '/'} to={to} onClick={() => setSidebar(false)}><Icon size={17} strokeWidth={1.75} /><span>{label}</span>{to === '/bandeja' && <small>{data.prospects.filter(lead => lead.status === 'Nuevo' && (!lead.recovery || lead.recovery === 'Recuperado')).length}</small>}</NavLink>)}</div>
  return <div className="shell">
    {sidebar && <button className="sidebar-scrim" aria-label="Cerrar menú" onClick={() => setSidebar(false)} />}
    <aside className={'sidebar ' + (sidebar ? 'open' : '')}>
      <Link className="brand" to="/" onClick={() => setSidebar(false)}><span className="brand-icon"><House size={21} strokeWidth={2.1} /></span><span>better<span>broker</span><b>.</b></span></Link>
      <div className="office-wrap"><button className="office-switch" onClick={() => setWorkspace(!workspace)} aria-expanded={workspace}><span className="office-icon"><Building2 size={17} /></span><span><strong>{office}</strong><small>Oficina inmobiliaria</small></span><ChevronDown size={14} /></button>
        {workspace && <div className="office-menu"><small>Oficinas disponibles</small><button onClick={() => setWorkspace(false)}><CheckCircle2 size={15} />{office}</button></div>}
      </div>
      <nav className="sidebar-nav" aria-label="Navegación principal">{group('ESPACIO DE TRABAJO', main)}{group('MARKETING', marketing)}{group('ADMINISTRACIÓN', admin)}</nav>
      <div className="sidebar-bottom"><button onClick={() => setDialog('help')}><CircleHelp size={17} /> Ayuda del prototipo <ArrowUpRight size={13} /></button><div className="sidebar-footer"><span className="demo-dot" /> Entorno de demostración</div></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><button className="mobile-menu" aria-label="Abrir menú" onClick={() => setSidebar(true)}><MenuIcon size={21} /></button><House size={15} className="crumb-home" /><span className="crumb-section">{section}</span><ChevronRight size={13} /><Link to={match.to}>{match.title}</Link>{labels.map((label, i) => <span className="crumb-extra" key={i}><ChevronRight size={13} />{label}</span>)}</div>
        <div className="top-actions"><Button className="global-search" onClick={() => { setQuery(''); setDialog('search') }}><Search size={15} /><span>Buscar</span><kbd><Command size={11} /> K</kbd></Button><button className="notification-button" aria-label="Notificaciones" onClick={() => setDialog('notifications')}><Bell size={18} />{!notificationsRead && <i />}</button><span className="top-divider" /><button className="profile" onClick={() => setDialog('profile')} aria-label="Perfil de Mariana Torres"><Avatar employee="e1" /><span><strong>Mariana Torres</strong><small>Administradora</small></span><ChevronDown size={13} /></button></div>
      </header>
      <main className="content"><Outlet /></main>
    </div>
    {notice && <div className="toast" role="status"><CheckCircle2 size={18} />{notice}</div>}
    {dialog === 'search' && <Dialog title="Buscar en BetterBroker" onClose={() => setDialog('')}><SearchInput value={query} onChange={setQuery} placeholder="Campaña, propiedad o prospecto…" /><div className="search-results">{results.map(item => <Link key={item.url} to={item.url} onClick={() => setDialog('')}><Search size={15} /><span>{item.label}<small>{item.detail}</small></span><ChevronRight size={14} /></Link>)}{!results.length && <EmptyState />}</div></Dialog>}
    {dialog === 'notifications' && <Dialog title="Notificaciones" onClose={() => setDialog('')}><div className="stack"><p className="muted">Actividad reciente de la oficina.</p><Link className="notification-row" to="/marketing/meta/leads" onClick={() => setDialog('')}><Inbox size={17} /> Consultar leads y errores de recepción <ChevronRight size={14} /></Link><Link className="notification-row" to="/marketing/meta" onClick={() => setDialog('')}><Activity size={17} /> Consultar recomendaciones de rendimiento <ChevronRight size={14} /></Link><Button onClick={() => { setNotificationsRead(true); setDialog('') }}><CheckCircle2 size={16} /> Marcar como leídas</Button></div></Dialog>}
    {dialog === 'profile' && <Dialog title="Perfil de demostración" onClose={() => setDialog('')}><div className="person"><Avatar employee="e1" /><div><strong>Mariana Torres</strong><p className="muted">Administradora · {office}</p></div></div></Dialog>}
    {dialog === 'help' && <Dialog title="Ayuda del prototipo" onClose={() => setDialog('')}><div className="stack"><p>Explora el rendimiento, crea campañas y prueba la recepción de prospectos en la oficina de demostración.</p><Link className="notification-row" to="/marketing/meta/configuracion" onClick={() => setDialog('')}><Globe2 size={17} /> Configuración de Meta Ads <ChevronRight size={14} /></Link><Button onClick={() => setDialog('')}><X size={15} /> Cerrar</Button></div></Dialog>}
  </div>
}
