import { useMemo, useState } from 'react'
import { BadgeCheck, ChevronDown, CircleHelp, Clock3, FileText, Filter, Inbox, Plus, Search } from 'lucide-react'
import { StatCard } from '../../components/ui/StatCard.jsx'
import { OrderCard } from './OrderCard.jsx'
import { UploadModal } from './UploadModal.jsx'

export function OrdersPage({ orders, onSelectOrder, onAddAttachment }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All documents')
  const [isUploadOpen, setUploadOpen] = useState(false)
  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesStatus = statusFilter === 'All documents' || order.status === statusFilter
    const searchText = `${order.fileName} ${order.sender} ${order.purchase_order.company_name} ${order.purchase_order.purchase_order_id}`.toLowerCase()
    return matchesStatus && searchText.includes(search.toLowerCase())
  }), [orders, search, statusFilter])

  function handleUpload(file) {
    onAddAttachment(file)
    setUploadOpen(false)
  }

  function cycleStatusFilter() {
    setStatusFilter((current) => current === 'All documents' ? 'Processed' : current === 'Processed' ? 'Queued' : 'All documents')
  }

  return (
    <main className="page-content">
      <div className="welcome-row"><div><div className="eyebrow">OVERVIEW</div><h1>Your order inbox</h1><p>Purchase orders collected from your connected email and processed attachments.</p></div><button className="primary-button" onClick={() => setUploadOpen(true)}><Plus size={16} />Upload attachment</button></div>
      <div className="demo-banner"><CircleHelp size={15} /><span><b>Preview data</b> These example orders are local demo records. The backend does not yet expose an API to list or upload documents.</span></div>
      <section className="stats-grid">
        <StatCard label="Total documents" value={orders.length} detail="Across your workspace" icon={FileText} />
        <StatCard label="Successfully processed" value={orders.filter((order) => order.status === 'Processed').length} detail="Validated purchase orders" icon={BadgeCheck} />
        <StatCard label="Awaiting processing" value={orders.filter((order) => order.status !== 'Processed').length} detail="Recently added attachments" icon={Clock3} tone="amber" />
      </section>
      <section className="documents-section">
        <div className="section-heading"><div><h2>Documents</h2><p>Your recently processed attachments</p></div><button className="secondary-button filter-button" onClick={cycleStatusFilter}><Filter size={15} />{statusFilter}<ChevronDown size={14} /></button></div>
        <div className="toolbar"><div className="search-box"><Search size={16} /><input aria-label="Search orders" placeholder="Search by file, supplier or PO number…" value={search} onChange={(event) => setSearch(event.target.value)} /><span className="search-shortcut">/</span></div><div className="result-count">Showing <b>{filteredOrders.length}</b> of {orders.length} documents</div></div>
        {filteredOrders.length ? <div className="orders-grid">{filteredOrders.map((order) => <OrderCard key={order.id} order={order} onSelect={onSelectOrder} />)}</div> : <div className="empty-state"><Search size={24} /><b>No matching documents</b><span>Try another file name, supplier or PO number.</span></div>}
        <div className="email-source-note"><Inbox size={16} /><div><b>Email ingestion configured</b><span>The backend checks for unread email attachments on a timer.</span></div><span className="source-status"><span />Timer trigger</span></div>
      </section>
      {isUploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onUpload={handleUpload} />}
    </main>
  )
}
