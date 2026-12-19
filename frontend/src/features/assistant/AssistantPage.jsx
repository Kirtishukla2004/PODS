import { useState } from 'react'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { OrderAssistant } from './OrderAssistant.jsx'

export function AssistantPage({ orders, onSelectOrder }) {
  const [selectedId, setSelectedId] = useState(orders[0]?.id ?? '')
  const selectedOrder = orders.find((order) => order.id === selectedId) ?? orders[0]

  return (
    <main className="page-content assistant-page">
      <div className="welcome-row assistant-welcome"><div><div className="eyebrow">PODS ASSISTANT</div><h1>Get answers from your orders</h1><p>Select a processed order to ask questions about its extracted data.</p></div></div>
      <div className="assistant-order-select"><label htmlFor="orderSelect">ORDER CONTEXT</label><select id="orderSelect" value={selectedOrder?.id ?? ''} onChange={(event) => setSelectedId(event.target.value)}>{orders.map((order) => <option key={order.id} value={order.id}>{order.purchase_order.purchase_order_id} — {order.purchase_order.company_name}</option>)}</select>{selectedOrder && <button className="secondary-button" onClick={() => onSelectOrder(selectedOrder)}><ArrowUpRight size={15} />View order</button>}</div>
      {selectedOrder ? <div className="assistant-large"><OrderAssistant key={selectedOrder.id} order={selectedOrder} /></div> : <div className="empty-state">Upload a document to start asking questions.</div>}
      <div className="assistant-info"><Sparkles size={16} /><span><b>Assistant preview</b> Answers use the selected order’s local example data. Connect the RAG and database service when it is ready.</span></div>
    </main>
  )
}
