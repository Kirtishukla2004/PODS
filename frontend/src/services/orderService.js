import { deduplicateOrdersByFileName } from '../domain/orderCollection.js'

const API_BASE_URL = (import.meta.env.VITE_PODS_API_BASE_URL || '/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {})

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new Error(`Could not reach the PODS API at ${API_BASE_URL}. Start the Azure Functions backend or check VITE_PODS_API_BASE_URL.`)
  }

  let payload = {}
  try { payload = await response.json() } catch { /* retain the HTTP status message below */ }
  if (!response.ok) {
    const error = new Error(payload.error || `PODS API request failed (${response.status}).`)
    error.order = payload.order
    error.logs = payload.logs || payload.order?.processingLogs || []
    throw error
  }
  return payload
}

export const orderService = {
  async getOrders() {
    const payload = await request('/orders')
    return deduplicateOrdersByFileName(payload.orders || [])
  },

  async uploadAttachment(file) {
    const filename = encodeURIComponent(file.name)
    const contentType = file.type || 'application/octet-stream'
    const payload = await request(`/orders/upload?filename=${filename}`, {
      method: 'POST',
      headers: { 'Content-Type': contentType },
      body: file,
    })
    if (!payload.order) throw new Error('The API accepted the upload but did not return an order record.')
    return payload.order
  },
}
