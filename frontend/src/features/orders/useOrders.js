import { useState } from 'react'
export function useOrders(orderRepository) {
  const [orders, setOrders] = useState(() => orderRepository.getInitialOrders())

  function addAttachment(file) {
    const order = orderRepository.createQueuedAttachment(file)
    setOrders((currentOrders) => [order, ...currentOrders])
    return order
  }

  return { orders, addAttachment }
}
