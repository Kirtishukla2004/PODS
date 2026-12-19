import { Activity, ChevronDown, Inbox, LogOut, MessageCircle } from 'lucide-react'
import { Brand } from './Brand.jsx'

export function Sidebar({ activePage, orderCount, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand /></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Workspace navigation">
        <button onClick={() => onNavigate('orders')} className={`nav-item ${activePage !== 'assistant' ? 'nav-active' : ''}`}><Inbox size={17} />Processed orders<span className="nav-count">{orderCount}</span></button>
        <button onClick={() => onNavigate('assistant')} className={`nav-item ${activePage === 'assistant' ? 'nav-active' : ''}`}><MessageCircle size={17} />Order assistant<span className="nav-beta">BETA</span></button>
      </nav>
      <div className="sidebar-bottom">
        <div className="pipeline-card"><div className="pipeline-heading"><span className="pipeline-dot" />Pipeline status</div><p>Email ingestion is configured</p><span className="pipeline-time"><Activity size={13} /> Azure Functions timer</span></div>
        <button className="nav-item logout-button" onClick={onLogout}><LogOut size={17} />Sign out</button>
        <div className="sidebar-user"><div className="avatar">AD</div><div className="user-label"><b>Administrator</b><span>Workspace admin</span></div><ChevronDown size={15} className="muted-icon" /></div>
      </div>
    </aside>
  )
}
