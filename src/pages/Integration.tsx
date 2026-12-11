import { Activity, ArrowLeft, ArrowRight, Braces, Building2, Cable, Database, Globe2, Link2, MousePointer2, RefreshCw, ScanLine, Settings, ShieldCheck, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink, Checkbox, Details, Dialog, Field, Info, Input, MetricCard, Options, PageHeader, Panel, SectionHeader, Select, StatusBadge, Switch, Table } from '../components/ui'
import { accounts, landingUrl, pages, portfolios } from '../data/mock'
import { num, timeLabel, trackingEvents } from '../data/metrics'
import { useStore } from '../data/store'
import { SubscriptionPanel } from './Forms'
import { formRoot, leadRoot, metaRoot } from './MetaOverview'

const requested = ['pages_show_list', 'pages_read_engagement', 'business_management', 'ads_read', 'ads_management', 'pages_manage_metadata', 'leads_retrieval', 'pages_manage_ads', 'public_profile', 'Marketing API Access Tier']

export function Integrations() {
  const { data } = useStore()
  return <div className="page"><PageHeader title="Integraciones" description="Gestiona las conexiones de demostración de tu oficina." />
    <div className="two-columns"><Panel className="fitted-panel"><SectionHeader title="Meta Ads" description="Cuentas publicitarias, páginas y recepción de formularios."><StatusBadge>{data.integration.connected ? 'Conectado' : 'Desconectado'}</StatusBadge></SectionHeader><ButtonLink to={metaRoot + '/configuracion'} kind="primary"><Settings size={16} /> Configurar Meta Ads</ButtonLink></Panel>
    <Panel className="fitted-panel"><SectionHeader title="WhatsApp Business" description="Conversaciones vinculadas a prospectos." /><ButtonLink to="/mensajes">Ver conversaciones <ArrowRight size={15} /></ButtonLink></Panel></div>
  </div>
}

export function MetaSettings() {
  const { data, setData, notify, sync } = useStore()
  const integration = data.integration
  const [selectedAccounts, setSelectedAccounts] = useState(integration.accounts)
  const [selectedPages, setSelectedPages] = useState(integration.pages)
  const [disconnect, setDisconnect] = useState(false)
  const [assets, setAssets] = useState(false)
  const update = (changes: Partial<typeof integration>) => setData(previous => ({ ...previous, integration: { ...previous.integration, ...changes } }))
  const activate = () => { update({ connected: true, sync: new Date().toISOString() }); notify(integration.connected ? 'Vinculación simulada renovada.' : 'Conexión de demostración activada.') }
  return <div className="page"><Link className="back-link" to={metaRoot}><ArrowLeft size={15} /> Volver a Meta Ads</Link>
    <PageHeader title="Configuración de Meta Ads" description="Revisa la conexión, los activos publicitarios y el estado de recepción.">
      <Button onClick={sync}><ShieldCheck size={16} /> Comprobar conexión</Button><Button kind="primary" onClick={activate}><Link2 size={16} /> {integration.connected ? 'Volver a vincular' : 'Conectar'}</Button>
    </PageHeader>
    <div className="two-columns">
      <Panel className="fitted-panel"><SectionHeader title="Estado de la integración"><StatusBadge>{integration.connected ? 'Conectado' : 'Desconectado'}</StatusBadge></SectionHeader>
        <Details items={[
          { label: 'Última sincronización', value: timeLabel(integration.sync) }, { label: 'Cuentas seleccionadas', value: integration.accounts.length },
          { label: 'Páginas seleccionadas', value: integration.pages.length }, { label: 'Recepción de leads', value: integration.connected ? integration.pages.filter(id => data.subscriptions[id]?.active).length + ' páginas suscritas' : 'Conexión pausada' },
        ]} /><div className="row-actions"><Button onClick={() => setAssets(true)}><RefreshCw size={15} /> Buscar cuentas y páginas</Button>{integration.connected && <Button kind="danger" onClick={() => setDisconnect(true)}>Desconectar</Button>}</div>
      </Panel>
      <Panel className="fitted-panel"><SectionHeader title="Permisos solicitados" description="App Review · estado real de aprobación pendiente de confirmación." /><div className="permission-list">{requested.map(permission => <StatusBadge dot={false} key={permission}>{permission}</StatusBadge>)}</div></Panel>
    </div>
    <Panel><div className="panel-heading"><SectionHeader title="Activos disponibles" description="Selecciona las cuentas y páginas que aparecerán en los flujos de la oficina."><Button kind="primary" onClick={() => { update({ accounts: selectedAccounts, pages: selectedPages }); notify('Selección de activos guardada.') }}>Guardar selección</Button></SectionHeader></div>
      <Table headers={['Activo', 'Tipo', 'Portafolio empresarial', 'Selección']}>{portfolios.map(portfolio => <tr key={portfolio.id}><td><div className="person"><span className="metric-icon blue"><Building2 size={15} /></span><strong>{portfolio.name}</strong></div></td><td>Portafolio</td><td>—</td><td>Según activos seleccionados</td></tr>)}
        {accounts.map(item => <tr key={item.id}><td><div className="person"><span className="metric-icon rose"><Wallet size={15} /></span><div><strong>{item.name}</strong><small className="cell-detail">{item.reference}</small></div></div></td><td>Cuenta publicitaria</td><td>{portfolios.find(portfolio => portfolio.id === item.portfolioId)?.name}</td><td><Switch label={'Seleccionar cuenta ' + item.name} checked={selectedAccounts.includes(item.id)} onChange={checked => setSelectedAccounts(previous => checked ? [...previous, item.id] : previous.filter(id => id !== item.id))} /></td></tr>)}
        {pages.map(item => <tr key={item.id}><td><div className="person"><span className="metric-icon blue"><Globe2 size={15} /></span><strong>{item.name}</strong></div></td><td>Página de Facebook</td><td>{portfolios.find(portfolio => portfolio.id === item.portfolioId)?.name}</td><td><Switch label={'Seleccionar página ' + item.name} checked={selectedPages.includes(item.id)} onChange={checked => setSelectedPages(previous => checked ? [...previous, item.id] : previous.filter(id => id !== item.id))} /></td></tr>)}
      </Table>
    </Panel>
    <SubscriptionPanel ids={integration.pages} />
    <div className="row-actions"><ButtonLink to={formRoot}><ScanLine size={16} /> Buscar formularios</ButtonLink><ButtonLink to={leadRoot}>Consultar leads recuperados <ArrowRight size={15} /></ButtonLink></div>
    {disconnect && <Dialog title="Desconectar Meta Ads" onClose={() => setDisconnect(false)}><div className="stack"><p>La configuración conservará sus registros de ejemplo. Las acciones de recepción y sincronización quedarán pausadas.</p><Button kind="danger" onClick={() => { update({ connected: false }); setDisconnect(false); notify('Conexión de demostración desactivada.') }}>Confirmar desconexión</Button></div></Dialog>}
    {assets && <Dialog title="Activos de demostración" onClose={() => setAssets(false)}><div className="stack"><Info>{accounts.length} cuentas publicitarias y {pages.length} páginas disponibles.</Info>{portfolios.map(item => <div key={item.id} className="simple-row"><strong>{item.name}</strong><span>1 cuenta · 1 página</span></div>)}<Button kind="primary" onClick={() => { update({ sync: new Date().toISOString() }); setAssets(false); notify('Búsqueda de activos completada.') }}>Actualizar activos disponibles</Button></div></Dialog>}
  </div>
}

const datasets = ['Polanco web · Demostración', 'Residencial web · Demostración']
export function Tracking() {
  const { data, setData, notify } = useStore()
  const [draft, setDraft] = useState(data.tracking)
  const [test, setTest] = useState(false)
  const [event, setEvent] = useState('PageView')
  const browser = trackingEvents.reduce((sum, item) => sum + item.browser, 0)
  const server = trackingEvents.reduce((sum, item) => sum + item.server, 0)
  const dedup = trackingEvents.reduce((sum, item) => sum + item.dedup, 0)
  const tests = data.tracking.lastTest
  const update = (changes: Partial<typeof draft>) => setDraft(prior => ({ ...prior, ...changes }))
  const datasetAccount = draft.dataset === datasets[1] ? accounts[1] : accounts[0]
  return <div className="page"><PageHeader title="Medición y conversiones" description="Explora una futura integración de medición web y eventos del CRM."><Button onClick={() => setTest(true)}><Activity size={16} /> Probar evento</Button><Button kind="primary" disabled={!draft.domain.trim()} onClick={() => { setData(previous => ({ ...previous, tracking: { ...draft, lastTest: previous.tracking.lastTest } })); notify('Configuración de medición guardada.') }}>Guardar configuración</Button></PageHeader>
    <Info tone="amber"><strong>Integración futura · pendiente de validación técnica y de cumplimiento</strong><p>Meta Pixel, Conversions API, datasets y conversiones comerciales se presentan como propuestas. La actividad y las pruebas son de demostración.</p></Info>
    <div className="metric-grid four"><MetricCard label="Eventos recibidos" value={num(browser + server - dedup)} icon={Activity} detail="Totales deduplicados" /><MetricCard label="Del navegador" value={num(browser)} icon={MousePointer2} tone="blue" /><MetricCard label="Del servidor" value={num(server)} icon={Braces} tone="purple" /><MetricCard label="Eventos deduplicados" value={num(dedup)} icon={Cable} tone="green" /></div>
    <div className="two-columns"><Panel className="fitted-panel stack"><SectionHeader title="Fuente de datos" description="Dataset, dominio y landings asociados."><span className="metric-icon blue"><Database size={17} /></span></SectionHeader>
      <div className="form-grid"><Field label="Dataset"><Select value={draft.dataset} onChange={event => update({ dataset: event.target.value })}><Options items={datasets} /></Select></Field><Field label="Dominio asociado"><Input value={draft.domain} onChange={event => update({ domain: event.target.value })} /></Field></div>
      <Details items={[{ label: 'Cuenta publicitaria', value: datasetAccount.name }, { label: 'Estado de conexión', value: 'En demostración' }, { label: 'Configuración', value: draft.domain.includes('.') ? 'Dominio ingresado' : 'Dominio por revisar' }]} />
      <h3>Landings publicadas</h3><div className="checkbox-grid">{data.landings.filter(item => item.published).map(item => <Checkbox checked={draft.landings.includes(item.id)} key={item.id} onChange={checked => update({ landings: checked ? [...draft.landings, item.id] : draft.landings.filter(id => id !== item.id) })}><span title={landingUrl(item)}>{item.name}</span></Checkbox>)}</div></Panel>
      <Panel className="fitted-panel stack"><SectionHeader title="Diagnóstico" description="Última actividad de la fuente y tareas de configuración." /><Details items={[
        { label: 'Último evento en la muestra', value: '10 dic 2026, 10:42 · ViewContent' }, { label: 'Última prueba', value: tests || 'Sin pruebas ejecutadas' },
        { label: 'Dominio', value: <StatusBadge tone="amber">Validación pendiente</StatusBadge> }, { label: 'Conversiones comerciales', value: 'Elegibilidad y esquema por validar' },
      ]} /><Info tone="amber">Completar validación de dominio y revisar la cobertura de eventos del servidor.</Info></Panel></div>
    <Panel><div className="panel-heading"><SectionHeader title="Eventos y conversiones" description="Actividad web de ejemplo e hitos comerciales conceptuales." /></div><Table headers={['Evento', 'Fuente', 'Navegador', 'Servidor', 'Deduplicados', 'Configuración']}>{trackingEvents.map(item => <tr key={item.name}><td><strong>{item.name}</strong><small className="cell-detail">{item.title}</small></td><td><StatusBadge tone={item.kind === 'CRM' ? 'purple' : 'blue'} dot={false}>{item.kind}</StatusBadge></td><td>{item.kind === 'Web' ? num(item.browser) : '—'}</td><td>{item.kind === 'Web' ? num(item.server) : '—'}</td><td>{item.kind === 'Web' ? num(item.dedup) : '—'}</td><td>{item.kind === 'Web' ? <Switch label={'Activar evento ' + item.name} checked={draft.events.includes(item.name)} onChange={checked => update({ events: checked ? [...draft.events, item.name] : draft.events.filter(e => e !== item.name) })} /> : <StatusBadge tone="amber">Conceptual</StatusBadge>}</td></tr>)}</Table></Panel>
    {test && <Dialog title="Prueba de eventos" onClose={() => setTest(false)}><div className="stack"><Field label="Evento de demostración"><Select value={event} onChange={e => setEvent(e.target.value)}><Options items={trackingEvents.filter(item => item.kind === 'Web').map(item => item.name)} /></Select></Field><Button kind="primary" onClick={() => { const lastTest = event + ' · ' + timeLabel(new Date().toISOString()); setData(previous => ({ ...previous, tracking: { ...previous.tracking, lastTest } })); setTest(false); notify('Prueba local de ' + event + ' completada.') }}>Ejecutar prueba local</Button></div></Dialog>}
  </div>
}
