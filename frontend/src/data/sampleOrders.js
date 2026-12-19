export const sampleOrders = [
  {
    id: 'po-10482', fileName: 'Northstar_Q4_Office_Supplies.pdf', fileType: 'PDF', fileSize: '2.4 MB',
    emailSubject: 'Purchase order PO-10482 — Q4 office supplies', sender: 'Maya Chen <maya.chen@northstar.io>', received: 'Dec 18, 2026 · 10:42 AM', status: 'Processed',
    purchase_order: {
      source: { sender_name: 'Maya Chen', sender_email: 'maya.chen@northstar.io', sender_company: 'Northstar Systems', license_or_certificate: { type: 'GSTIN', number: '27AAACN1234A1Z5' } },
      company_name: 'Northstar Systems', purchase_order_date: '12/17/2026',
      purchase_order_owner: { name: 'Maya Chen', email: 'maya.chen@northstar.io', phone: '+1 (415) 555-0182' },
      purchase_order_id: 'PO-10482', reference_number: 'Q4-OFF-2026', total_number_of_items: 3,
      items: [
        { item_name: 'Ergonomic desk chair', product_id: 'CHR-ERG-220', quantity: 24, unit: 'units' },
        { item_name: 'Adjustable monitor stand', product_id: 'MON-STD-14', quantity: 24, unit: 'units' },
        { item_name: 'Wireless keyboard and mouse set', product_id: 'ACC-WKM-08', quantity: 24, unit: 'sets' },
      ],
      delivery_destination: { company_name: 'Northstar Systems — San Francisco Office', address: '480 Townsend Street, Suite 400', city: 'San Francisco', state: 'California', postal_code: '94103', country: 'United States' },
      contact_information: { name: 'Jordan Lee', email: 'jordan.lee@northstar.io', phone: '+1 (415) 555-0114' },
      order_type: 'external', payment: { method: 'ACH transfer', status: 'pending', terms: 'Net 30', currency: 'USD', total_order_value: 18480 },
      notes: 'Please deliver before 5 PM. Call the receiving desk on arrival.',
    },
  },
  {
    id: 'po-10479', fileName: 'PO_7721_Harbor_Industrial.pdf', fileType: 'PDF', fileSize: '1.8 MB',
    emailSubject: 'New order: PO 7721', sender: 'Liam Patel <liam.patel@harborindustrial.com>', received: 'Dec 17, 2026 · 3:16 PM', status: 'Processed',
    purchase_order: {
      source: { sender_name: 'Liam Patel', sender_email: 'liam.patel@harborindustrial.com', sender_company: 'Harbor Industrial Supply', license_or_certificate: { type: 'Business license', number: 'CA-8841206' } },
      company_name: 'Harbor Industrial Supply', purchase_order_date: '12/16/2026',
      purchase_order_owner: { name: 'Liam Patel', email: 'liam.patel@harborindustrial.com', phone: '+1 (510) 555-0148' },
      purchase_order_id: 'PO-7721', reference_number: 'RFQ-2026-338', total_number_of_items: 2,
      items: [
        { item_name: 'Industrial safety gloves', product_id: 'SAFE-GLV-L', quantity: 120, unit: 'pairs' },
        { item_name: 'Protective eyewear', product_id: 'SAFE-EYE-2', quantity: 60, unit: 'units' },
      ],
      delivery_destination: { company_name: 'Northstar Systems — Oakland Warehouse', address: '2100 Maritime Street', city: 'Oakland', state: 'California', postal_code: '94607', country: 'United States' },
      contact_information: { name: 'Riley Morgan', email: 'riley.morgan@northstar.io', phone: '+1 (510) 555-0192' },
      order_type: 'external', payment: { method: 'Wire transfer', status: 'unpaid', terms: 'Net 45', currency: 'USD', total_order_value: 3420 },
      notes: 'Separate the safety gloves and eyewear into clearly labeled cartons.',
    },
  },
  {
    id: 'po-10476', fileName: 'Internal_PO_00813.pdf', fileType: 'PDF', fileSize: '940 KB',
    emailSubject: 'Internal replenishment request', sender: 'Olivia Brooks <olivia.brooks@northstar.io>', received: 'Dec 16, 2026 · 9:08 AM', status: 'Processed',
    purchase_order: {
      source: { sender_name: 'Olivia Brooks', sender_email: 'olivia.brooks@northstar.io', sender_company: 'Northstar Systems', license_or_certificate: { type: 'not provided', number: 'not provided' } },
      company_name: 'Northstar Systems', purchase_order_date: '12/15/2026',
      purchase_order_owner: { name: 'Olivia Brooks', email: 'olivia.brooks@northstar.io', phone: 'not provided' },
      purchase_order_id: '00813', reference_number: 'not provided', total_number_of_items: 1,
      items: [{ item_name: 'Shipping labels, 4 × 6 in', product_id: 'SHIP-LBL-46', quantity: 50, unit: 'rolls' }],
      delivery_destination: { company_name: 'Northstar Systems — Austin Fulfillment Center', address: '9100 Metric Boulevard', city: 'Austin', state: 'Texas', postal_code: '78758', country: 'United States' },
      contact_information: { name: 'Warehouse receiving', email: 'austin-receiving@northstar.io', phone: '+1 (512) 555-0123' },
      order_type: 'internal', payment: { method: 'Internal transfer', status: 'paid', terms: 'Internal allocation', currency: 'USD', total_order_value: 625 },
      notes: 'Restock ahead of the holiday shipping period.',
    },
  },
]
