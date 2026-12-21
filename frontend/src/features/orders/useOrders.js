import { useCallback, useEffect, useState } from 'react'
import { deduplicateOrdersByFileName } from '../../domain/orderCollection.js'

const REFRESH_INTERVAL_MS = 7000

export function useOrders(orderRepository) {
  const [orders, setOrders] = useState([])
  const [isLoading, setLoading] = useState(true)
  const [connectionError, setConnectionError] = useState('')

  const refreshOrders = useCallback(async () => {
    try {
      const nextOrders = await orderRepository.getOrders()
      setOrders(nextOrders)
      setConnectionError('')
    } catch (error) {
      setConnectionError(error.message)
    } finally {
      setLoading(false)
    }
  }, [orderRepository])

  useEffect(() => {
    refreshOrders()
    const intervalId = window.setInterval(refreshOrders, REFRESH_INTERVAL_MS)
    return () => window.clearInterval(intervalId)
  }, [refreshOrders])

  const addAttachment = useCallback(async (file) => {
    try {
      const order = await orderRepository.uploadAttachment(file)
      setOrders((currentOrders) => deduplicateOrdersByFileName([order, ...currentOrders.filter((current) => current.id !== order.id)]))
      setConnectionError('')
      return order
    } catch (error) {
      if (error.order) setOrders((currentOrders) => deduplicateOrdersByFileName([error.order, ...currentOrders.filter((current) => current.id !== error.order.id)]))
      throw error
    }
  }, [orderRepository])

  return { orders, isLoading, connectionError, refreshOrders, addAttachment }
}
