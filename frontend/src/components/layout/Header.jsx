import { CircleHelp, Menu } from 'lucide-react'

export function Header({ title, subtitle, onMenu }) {
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Open menu"><Menu size={19} /></button>
      <div className="topbar-title"><div className="eyebrow">PODS WORKSPACE</div><h2>{title}</h2>{subtitle && <span>{subtitle}</span>}</div>
      <div className="topbar-right"><div className="system-status"><span className="pipeline-dot" />Demo workspace</div><div className="header-divider" /><button className="help-button" type="button"><CircleHelp size={17} /><span>Help</span></button><div className="avatar top-avatar">AD</div></div>
    </header>
  )
}
