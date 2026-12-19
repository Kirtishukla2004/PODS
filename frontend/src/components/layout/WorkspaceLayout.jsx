import { useState } from 'react'
import { Header } from './Header.jsx'
import { Sidebar } from './Sidebar.jsx'

const pageMetadata = {
  orders: { title: 'Processed orders', subtitle: 'Review purchase orders received and processed by PODS.' },
  assistant: { title: 'Order assistant', subtitle: 'Ask questions about your processed purchase orders.' },
  details: { title: 'Order details', subtitle: 'Processed document and extracted purchase order data.' },
}

export function WorkspaceLayout({ activePage, orderCount, onNavigate, onLogout, children }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const layoutPage = activePage === 'assistant' ? 'assistant' : activePage === 'details' ? 'details' : 'orders'
  const metadata = pageMetadata[layoutPage]

  return (
    <div className={`app-shell min-h-screen antialiased ${isSidebarOpen ? 'show-sidebar' : ''}`}>
      <Sidebar activePage={layoutPage} orderCount={orderCount} onNavigate={(page) => { setSidebarOpen(false); onNavigate(page) }} onLogout={onLogout} />
      <div className="main-shell">
        <Header {...metadata} onMenu={() => setSidebarOpen((open) => !open)} />
        {children}
      </div>
    </div>
  )
}
