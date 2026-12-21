import { useState } from 'react'
import { AlertTriangle, ArrowDownToLine, ArrowLeft, BadgeCheck, Check, Clock3, FileJson2, FileText } from 'lucide-react'
import { OrderAssistant } from '../assistant/OrderAssistant.jsx'
import { OrderFields } from './OrderFields.jsx'
import { getOrderFieldGroups } from '../../domain/orderSchema.js'
import { formatValue } from '../../utils/formatValue.js'

function downloadJson(order) {
  const result = order.extractionJson || { purchase_order: order.purchase_order }
  const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${order.purchase_order_id || 'purchase-order'}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

export function OrderDetailsPage({ order, onBack }) {
  const [activeTab, setActiveTab] = useState('details')
  const purchaseOrder = order.purchase_order
  const isProcessed = order.status === 'Processed'
  const hasFailed = order.status === 'Failed'

  return (
    <main className="page-content detail-page">
      <button className="back-link" onClick={onBack}><ArrowLeft size={16} />Back to processed orders</button>
      <div className="detail-title-row"><div><div className="eyebrow">PROCESSED ATTACHMENT</div><h1>{purchaseOrder.purchase_order_id !== 'Pending' && purchaseOrder.purchase_order_id !== 'not provided' ? `Purchase order ${formatValue(purchaseOrder.purchase_order_id)}` : order.fileName}</h1><p>{order.fileName} <span className="dot-separator">·</span> Received {order.received}</p></div><div className="detail-actions"><span className={`status-chip ${hasFailed ? 'status-failed' : !isProcessed ? 'status-queued' : ''}`}><span />{order.status}</span>{isProcessed && <button className="secondary-button" onClick={() => downloadJson(order)}><ArrowDownToLine size={15} />Export JSON</button>}</div></div>
      <div className="detail-layout">
        <section className="detail-main">
          <div className="document-summary"><div className="summary-file-icon"><FileText size={20} /></div><div className="summary-file-info"><b>{order.fileName}</b><span>{order.fileType} · {order.fileSize} <span className="dot-separator">·</span> Source: {order.sender}</span></div><span className="processed-badge"><Check size={14} />{order.status}</span></div>
          <div className="tabs-bar"><button className={activeTab === 'details' ? 'tab-active' : ''} onClick={() => setActiveTab('details')}><FileText size={15} />Extracted details</button><button className={activeTab === 'json' ? 'tab-active' : ''} onClick={() => setActiveTab('json')}><FileJson2 size={15} />Raw JSON</button></div>
          {activeTab === 'details' ? (
            <div className="details-content">
              <div className={`extraction-notice ${hasFailed ? 'failure-notice' : !isProcessed ? 'queued-notice' : ''}`}>{isProcessed ? <BadgeCheck size={17} /> : hasFailed ? <AlertTriangle size={17} /> : <Clock3 size={17} />}<div><b>{isProcessed ? 'Extraction complete' : hasFailed ? 'Backend processing failed' : 'Waiting for backend processing'}</b><span>{isProcessed ? 'Purchase order data has been extracted and validated.' : hasFailed ? order.error || 'The backend could not extract this purchase order.' : 'This attachment is queued for backend processing.'}</span></div></div>
              {order.processingLogs?.length > 0 && <section className="processing-logs"><h3>BACKEND PROCESSING LOG</h3>{order.processingLogs.map((entry, index) => <div className="processing-log-line" key={`${entry.stage}-${index}`}><span>{entry.stage}</span><p>{entry.message}</p></div>)}</section>}
              <div className="field-groups"><OrderFields groups={getOrderFieldGroups(purchaseOrder)} /></div>
              <section className="items-section"><div className="items-heading"><div><h3>LINE ITEMS</h3><span>{formatValue(purchaseOrder.total_number_of_items)} items extracted</span></div><span className="items-count">{purchaseOrder.items.length} rows</span></div><div className="items-table-wrap"><table className="items-table"><thead><tr><th>ITEM</th><th>PRODUCT ID</th><th>QUANTITY</th><th>UNIT</th></tr></thead><tbody>{purchaseOrder.items.map((item, index) => <tr key={`${item.product_id}-${index}`}><td>{formatValue(item.item_name)}</td><td className="code-value">{formatValue(item.product_id)}</td><td>{formatValue(item.quantity)}</td><td>{formatValue(item.unit)}</td></tr>)}</tbody></table></div></section>
              <section className="notes-section"><h3>SPECIAL INSTRUCTIONS</h3><p>{formatValue(purchaseOrder.notes)}</p></section>
            </div>
          ) : (
            <div className="json-content"><div className="json-topline"><span><span className="json-live-dot" />{isProcessed ? 'Validated extraction output' : 'Pending extraction output'}</span>{isProcessed && <button className="copy-json-button" onClick={() => navigator.clipboard?.writeText(JSON.stringify(order.extractionJson || { purchase_order: purchaseOrder }, null, 2))}><FileJson2 size={14} />Copy JSON</button>}</div><pre>{JSON.stringify(order.extractionJson || { purchase_order: purchaseOrder }, null, 2)}</pre></div>
          )}
        </section>
        {isProcessed ? <OrderAssistant key={order.id} order={order} /> : <aside className="chat-panel pending-chat"><Clock3 size={19} /><b>{hasFailed ? 'Assistant unavailable' : 'Assistant available after processing'}</b><span>{hasFailed ? 'Fix the backend processing error and retry this document.' : 'Questions can be answered once the backend has extracted the purchase order details.'}</span></aside>}
      </div>
    </main>
  )
}
