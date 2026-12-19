import { sampleOrders } from '../data/sampleOrders.js'
import { createEmptyPurchaseOrder } from '../domain/orderSchema.js'
import { formatFileSize, formatReceivedAt } from '../utils/formatValue.js'

// Demo adapter: swap this implementation for HTTP calls when backend endpoints are available.
export const orderService = {
  getInitialOrders() {
    return sampleOrders
  },

  createQueuedAttachment(file, now = new Date()) {
    return {
      id: `upload-${Date.now()}`,
      fileName: file.name,
      fileType: file.name.split('.').pop().toUpperCase(),
      fileSize: formatFileSize(file.size),
      emailSubject: 'Manual upload',
      sender: 'Uploaded by Administrator',
      received: formatReceivedAt(now),
      status: 'Queued',
      purchase_order: createEmptyPurchaseOrder(),
    }
  },
}
