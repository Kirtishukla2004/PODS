import { Boxes, Clock3, FileText } from 'lucide-react'
import { formatValue } from '../../utils/formatValue.js'

export function OrderCard({ order, onSelect }) {
  const purchaseOrder = order.purchase_order
  const total = purchaseOrder.payment.total_order_value
  return (
    <button className="order-card" onClick={() => onSelect(order)}>
      <div className="order-card-top"><span className="file-badge"><FileText size={18} /></span><span className={`status-chip ${order.status === 'Failed' ? 'status-failed' : order.status !== 'Processed' ? 'status-queued' : ''}`}><span />{order.status}</span><span className="card-more">···</span></div>
      <div className="order-name">{order.fileName}</div><div className="order-company">{formatValue(purchaseOrder.company_name)}</div>
      <div className="order-meta"><span><FileText size={14} />PO {formatValue(purchaseOrder.purchase_order_id)}</span><span><Clock3 size={14} />{order.received.split(' · ')[0]}</span></div>
      <div className="order-card-bottom"><div className="line-items"><span className="mini-item-icon"><Boxes size={14} /></span><span>{formatValue(purchaseOrder.total_number_of_items)} line items</span></div><div className="order-total">{typeof total === 'number' ? `${purchaseOrder.payment.currency} ${total.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : '—'}</div></div>
    </button>
  )
}
