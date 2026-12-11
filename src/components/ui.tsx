import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { ArrowDownRight, ArrowUpRight, CalendarDays, Check, ChevronDown, CircleHelp, Ellipsis, FolderOpen, Search, X, type LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { demoDay, accounts, employees, findEmployee } from '../data/mock'
import { firstDay, formatRange, presetRange, type Period, type Range } from '../data/metrics'

export function Button({ className = '', kind = 'secondary', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; children: ReactNode }) {
  return <button type="button" className={'btn btn-' + kind + ' ' + className} {...props}>{children}</button>
}
export function ButtonLink({ to, kind = 'secondary', children, className = '' }: { to: string; kind?: 'primary' | 'secondary' | 'ghost'; children: ReactNode; className?: string }) {
  return <Link to={to} className={'btn btn-' + kind + ' ' + className}>{children}</Link>
}
export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="text-link" to={to}>{children}</Link>
}
export function PageHeader({ title, description, children, icon: Icon }: { title: string; description?: string; children?: ReactNode; icon?: LucideIcon }) {
  return <div className="page-header">
    <div>{Icon && <div className="module-icon"><Icon size={23} /></div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>
    {children && <div className="head-actions">{children}</div>}
  </div>
}
export function SectionHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="section-header"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{children && <div className="row-actions">{children}</div>}</div>
}
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'panel ' + className}>{children}</section>
}
export function Tabs({ items }: { items: { label: string; to: string; end?: boolean }[] }) {
  return <nav className="tabs" aria-label="Secciones">{items.map(item => <NavLink to={item.to} end={item.end} key={item.to}>{item.label}</NavLink>)}</nav>
}
export function Segmented<T extends string>({ items, value, set }: { items: readonly T[]; value: T; set: (value: T) => void }) {
  return <div className="segmented">{items.map(item => <button type="button" key={item} onClick={() => set(item)} aria-pressed={value === item}>{item}</button>)}</div>
}
export function StatusBadge({ children, tone, dot = true }: { children: string; tone?: string; dot?: boolean }) {
  const automatic = ['Activa', 'Activo', 'Conectado', 'Recuperado', 'Publicada', 'En venta', 'Incorporado', 'Visita agendada', 'Operación cerrada', 'Suscrita', 'Calificado', 'Habilitado', 'Importado de Meta'].includes(children) ? 'green'
    : ['Error', 'Requiere atención', 'Desconectado'].includes(children) ? 'red'
    : ['Pendiente', 'En revisión', 'No suscrita', 'Reservada'].includes(children) ? 'amber'
    : ['Nuevo', 'Contactado', 'En renta', 'En seguimiento', 'Demostración'].includes(children) ? 'blue' : 'gray'
  return <span className={'badge ' + (tone || automatic)}>{dot && <i />}{children}</span>
}
export function MetricCard({ label, value, icon: Icon, tone = 'rose', detail, delta, inverse = false }: { label: string; value: ReactNode; icon?: LucideIcon; tone?: string; detail?: ReactNode; delta?: number | null; inverse?: boolean }) {
  const positive = typeof delta === 'number' && delta >= 0
  return <div className="metric-card">
    <div className="metric-top"><span>{label}</span>{Icon && <span className={'metric-icon ' + tone}><Icon size={17} strokeWidth={1.8} /></span>}</div>
    <div className="metric-value">{value}</div>
    {(detail || typeof delta === 'number') && <div className="metric-detail">{typeof delta === 'number' && <span className={'delta ' + ((inverse ? !positive : positive) ? 'green' : 'red')}>{positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(delta * 100).toFixed(1)}%</span>}{detail}</div>}
  </div>
}
export function EmptyState({ title = 'Sin resultados', description = 'Ajusta los filtros para encontrar registros.', children }: { title?: string; description?: string; children?: ReactNode }) {
  return <div className="empty"><div className="empty-icon"><FolderOpen size={21} /></div><h3>{title}</h3><p>{description}</p>{children}</div>
}
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}
export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={'input ' + (props.className || '')} />
}
export function Select({ children, className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <span className={'select-wrap ' + className}><select {...props} className="input">{children}</select><ChevronDown size={14} /></span>
}
export function Options({ items }: { items: readonly (string | { id: string; name: string })[] }) {
  return <>{items.map(item => typeof item === 'string' ? <option key={item}>{item}</option> : <option key={item.id} value={item.id}>{item.name}</option>)}</>
}
export function SearchInput({ value, onChange, placeholder = 'Buscar…' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="search-input"><Search size={16} /><Input aria-label={placeholder} placeholder={placeholder} value={value} onChange={event => onChange(event.target.value)} /></div>
}
export function AccountSelector({ value, onChange, all = true, choices = accounts.map(item => item.id) }: { value: string; onChange: (id: string) => void; all?: boolean; choices?: string[] }) {
  return <Select aria-label="Cuenta publicitaria" value={value} onChange={event => onChange(event.target.value)}>{all && <option value="">Todas las cuentas</option>}{accounts.filter(item => choices.includes(item.id)).map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</Select>
}
export function EmployeeSelector({ value, onChange, empty = 'Sin asignar' }: { value: string; onChange: (id: string) => void; empty?: string }) {
  return <Select aria-label="Empleado responsable" value={value} onChange={event => onChange(event.target.value)}><option value="">{empty}</option><Options items={employees} /></Select>
}
export function Avatar({ employee, name, small = false }: { employee?: string; name?: string; small?: boolean }) {
  const person = employee ? findEmployee(employee) : undefined
  const initials = person?.initials || name?.split(' ').slice(0, 2).map(part => part[0]).join('') || '–'
  return <span className={'avatar ' + (person?.color || 'rose') + (small ? ' small' : '')}>{initials}</span>
}
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return <button type="button" className="switch" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)}><span /></button>
}

export function DateRangeSelector({ range, onChange }: { range: Range; onChange: (range: Range) => void }) {
  const [period, setPeriod] = useState<Period>(() => (['7', '14', '30', '90'] as const).find(item => presetRange(item).start === range.start && presetRange(item).end === range.end) || 'custom')
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(range.start)
  const [end, setEnd] = useState(range.end)
  const labels: Record<Period, string> = { '7': 'Últimos 7 días', '14': 'Últimos 14 días', '30': 'Últimos 30 días', '90': 'Últimos 90 días', custom: 'Rango personalizado' }
  return <div className="date-picker">
    <Button aria-expanded={open} aria-label={'Período: ' + labels[period]} onClick={() => setOpen(!open)}><CalendarDays size={16} />{period === 'custom' ? formatRange(range) : labels[period]}<ChevronDown size={14} /></Button>
    {open && <><button className="menu-dismiss" aria-label="Cerrar selector" onClick={() => setOpen(false)} /><div className="menu date-menu">
      {(['7', '14', '30', '90'] as const).map(item => <button className="menu-item" key={item} onClick={() => { setPeriod(item); onChange(presetRange(item)); setOpen(false) }}>{labels[item]}{period === item && <Check size={14} />}</button>)}
      <div className="date-custom"><strong>Rango personalizado</strong><div className="form-grid">
        <Field label="Desde"><Input type="date" min={firstDay} max={end} value={start} onChange={event => setStart(event.target.value)} /></Field>
        <Field label="Hasta"><Input type="date" min={start} max={demoDay} value={end} onChange={event => setEnd(event.target.value)} /></Field>
      </div><Button kind="primary" disabled={!start || !end || start > end || start < firstDay || end > demoDay} onClick={() => { onChange({ start, end }); setPeriod('custom'); setOpen(false) }}>Aplicar rango</Button></div>
    </div></>}
  </div>
}

export function Menu({ label = 'Más acciones', items }: { label?: string; items: { label: string; run?: () => void; to?: string }[] }) {
  const [position, setPosition] = useState<{ top: number; left: number }>()
  const button = useRef<HTMLDivElement>(null)
  const close = () => setPosition(undefined)
  useEffect(() => {
    if (!position) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { close(); button.current?.querySelector('button')?.focus() } }
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [position])
  return <div ref={button} className="menu-root">
    <Button className="icon-btn" title={label} aria-label={label} aria-expanded={Boolean(position)} kind="ghost" onClick={() => {
      if (position) { close(); return }
      const rect = button.current?.getBoundingClientRect()
      if (!rect) return
      const menuHeight = items.length * 32 + 10
      setPosition({ top: Math.max(5, rect.bottom + menuHeight + 5 < window.innerHeight ? rect.bottom + 5 : rect.top - menuHeight - 4), left: Math.max(5, Math.min(window.innerWidth - 185, rect.right - 172)) })
    }}><Ellipsis size={18} /></Button>
    {position && createPortal(<><button className="menu-dismiss" aria-label="Cerrar acciones" onClick={close} /><div className="menu floating-menu" style={position}>{items.map(item => item.to
      ? <Link key={item.label} className="menu-item" to={item.to} onClick={close}>{item.label}</Link>
      : <button key={item.label} className="menu-item" onClick={() => { close(); item.run?.() }}>{item.label}</button>)}</div></>, document.body)}
  </div>
}
export function Dialog({ title, children, onClose, drawer = false }: { title: string; children: ReactNode; onClose: () => void; drawer?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => { node?.close() }
  }, [])
  return <dialog ref={dialog} aria-labelledby={id} className={drawer ? 'dialog drawer' : 'dialog'} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-content"><header><h2 id={id}>{title}</h2><Button className="icon-btn" kind="ghost" onClick={onClose} aria-label="Cerrar"><X size={19} /></Button></header><div className="dialog-body">{children}</div></div>
  </dialog>
}
export function Table({ headers, children, caption, empty, className = '' }: { headers: string[]; children: ReactNode; caption?: string; empty?: boolean; className?: string }) {
  return <div className={'table-wrap ' + className}><table>{caption && <caption className="sr-only">{caption}</caption>}<thead><tr>{headers.map((item, i) => <th key={i} scope="col">{item}</th>)}</tr></thead><tbody>{children}</tbody></table>{empty && <EmptyState />}</div>
}
export function Details({ items }: { items: { label: string; value: ReactNode }[] }) {
  return <dl className="details">{items.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
}
export function Info({ children, tone = 'blue' }: { children: ReactNode; tone?: string }) {
  return <div className={'info ' + tone}><CircleHelp size={17} /><div>{children}</div></div>
}
export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (value: boolean) => void; children: ReactNode }) {
  return <label className="checkbox"><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />{children}</label>
}
export function needle(value: string) {
  return value.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}
export function matches(query: string, ...values: (string | undefined)[]) {
  return needle(values.join(' ')).includes(needle(query))
}
