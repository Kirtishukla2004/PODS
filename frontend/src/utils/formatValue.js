export function formatValue(value) {
  if (value === 'not provided' || value === null || value === undefined || value === '') return 'Not provided'
  if (typeof value === 'number') return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
  return String(value)
}

