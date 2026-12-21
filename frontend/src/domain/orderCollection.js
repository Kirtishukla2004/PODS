function getCreatedTime(order) {
  const timestamp = order.createdAt || order.received
  const parsed = Date.parse(timestamp)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function deduplicateOrdersByFileName(orders) {
  const newestFirst = [...orders].sort((left, right) => getCreatedTime(right) - getCreatedTime(left))
  const seenFileNames = new Set()

  return newestFirst.filter((order) => {
    const normalizedName = String(order.fileName || '').trim().toLocaleLowerCase()
    if (!normalizedName) return true
    if (seenFileNames.has(normalizedName)) return false
    seenFileNames.add(normalizedName)
    return true
  })
}
