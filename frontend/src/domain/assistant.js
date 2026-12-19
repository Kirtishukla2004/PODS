import { formatValue } from '../utils/formatValue.js'

export function answerFromOrder(order, question) {
  const purchaseOrder = order.purchase_order
  const text = question.toLowerCase()
  if (text.includes('item') || text.includes('product') || text.includes('sku')) {
    const items = purchaseOrder.items.map((item) => `${item.item_name} (SKU ${item.product_id}), quantity ${formatValue(item.quantity)} ${formatValue(item.unit)}`).join('; ')
    return `This order has ${formatValue(purchaseOrder.total_number_of_items)} line items: ${items}.`
  }
  if (text.includes('deliver') || text.includes('address') || text.includes('ship')) {
    const destination = purchaseOrder.delivery_destination
    return `The delivery destination is ${destination.company_name}, ${destination.address}, ${destination.city}, ${destination.state} ${destination.postal_code}, ${destination.country}. The contact is ${purchaseOrder.contact_information.name} (${purchaseOrder.contact_information.phone}).`
  }
  if (text.includes('payment') || text.includes('term') || text.includes('amount') || text.includes('total')) {
    return `Payment is ${purchaseOrder.payment.status} by ${purchaseOrder.payment.method}, with ${purchaseOrder.payment.terms} terms. Total order value: ${formatValue(purchaseOrder.payment.currency)} ${formatValue(purchaseOrder.payment.total_order_value)}.`
  }
  if (text.includes('owner') || text.includes('contact') || text.includes('who')) {
    const owner = purchaseOrder.purchase_order_owner
    const contact = purchaseOrder.contact_information
    return `The order owner is ${owner.name}, ${owner.email}, ${owner.phone}. The order contact is ${contact.name}, ${contact.email}, ${contact.phone}.`
  }
  return `This is purchase order ${purchaseOrder.purchase_order_id} from ${purchaseOrder.company_name}, received ${order.received}. It contains ${formatValue(purchaseOrder.total_number_of_items)} line items and is ${purchaseOrder.payment.status}. Ask about its items, delivery destination, contacts or payment terms.`
}
