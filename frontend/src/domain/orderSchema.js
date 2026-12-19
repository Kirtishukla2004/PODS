export const MISSING_VALUE = 'not provided'

export function createEmptyPurchaseOrder() {
  const missing = MISSING_VALUE
  return {
    source: { sender_name: missing, sender_email: missing, sender_company: missing, license_or_certificate: { type: missing, number: missing } },
    company_name: missing,
    purchase_order_date: missing,
    purchase_order_owner: { name: missing, email: missing, phone: missing },
    purchase_order_id: 'Pending',
    reference_number: missing,
    total_number_of_items: missing,
    items: [{ item_name: missing, product_id: missing, quantity: missing, unit: missing }],
    delivery_destination: { company_name: missing, address: missing, city: missing, state: missing, postal_code: missing, country: missing },
    contact_information: { name: missing, email: missing, phone: missing },
    order_type: missing,
    payment: { method: missing, status: missing, terms: missing, currency: missing, total_order_value: missing },
    notes: missing,
  }
}

export function getOrderFieldGroups(order) {
  return [
    { title: 'PURCHASE ORDER', entries: [['Purchase order number', order.purchase_order_id], ['Reference number', order.reference_number], ['Order date', order.purchase_order_date], ['Order type', order.order_type], ['Total line items', order.total_number_of_items]] },
    { title: 'SOURCE', entries: [['Sender name', order.source.sender_name], ['Sender email', order.source.sender_email], ['Company', order.source.sender_company], ['Registration type', order.source.license_or_certificate.type], ['Registration number', order.source.license_or_certificate.number]] },
    { title: 'ORDER OWNER', entries: [['Name', order.purchase_order_owner.name], ['Email', order.purchase_order_owner.email], ['Phone', order.purchase_order_owner.phone]] },
    { title: 'DELIVERY DESTINATION', entries: [['Company', order.delivery_destination.company_name], ['Address', order.delivery_destination.address], ['City', order.delivery_destination.city], ['State / region', order.delivery_destination.state], ['Postal code', order.delivery_destination.postal_code], ['Country', order.delivery_destination.country]] },
    { title: 'ORDER CONTACT', entries: [['Name', order.contact_information.name], ['Email', order.contact_information.email], ['Phone', order.contact_information.phone]] },
    { title: 'PAYMENT', entries: [['Method', order.payment.method], ['Status', order.payment.status], ['Terms', order.payment.terms], ['Currency', order.payment.currency], ['Total value', typeof order.payment.total_order_value === 'number' ? `${order.payment.currency} ${order.payment.total_order_value.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : order.payment.total_order_value]] },
  ]
}
