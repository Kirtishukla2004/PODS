import { useState } from 'react'
import { LoginPage } from './features/auth/LoginPage.jsx'
import { AssistantPage } from './features/assistant/AssistantPage.jsx'
import { OrderDetailsPage } from './features/orders/OrderDetailsPage.jsx'
import { OrdersPage } from './features/orders/OrdersPage.jsx'
import { WorkspaceLayout } from './components/layout/WorkspaceLayout.jsx'
import { useOrders } from './features/orders/useOrders.js'
import { orderService } from './services/orderService.js'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  if (!isAuthenticated) return <LoginPage onLogin={() => setIsAuthenticated(true)} />
  return <AuthenticatedWorkspace onLogout={() => setIsAuthenticated(false)} />
}

function AuthenticatedWorkspace({ onLogout }) {
  const [activePage, setActivePage] = useState('orders')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const { orders, isLoading, connectionError, addAttachment } = useOrders(orderService)
  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null
  const openPage = (page) => { setSelectedOrderId(null); setActivePage(page) }

  return (
    <WorkspaceLayout activePage={selectedOrder ? 'details' : activePage} orderCount={orders.length} onNavigate={openPage} onLogout={onLogout}>
      {selectedOrder ? (
        <OrderDetailsPage order={selectedOrder} onBack={() => setSelectedOrderId(null)} />
      ) : activePage === 'assistant' ? (
        <AssistantPage orders={orders} onSelectOrder={(order) => setSelectedOrderId(order.id)} />
      ) : (
        <OrdersPage orders={orders} isLoading={isLoading} connectionError={connectionError} onSelectOrder={(order) => setSelectedOrderId(order.id)} onAddAttachment={addAttachment} />
      )}
    </WorkspaceLayout>
  )
}
