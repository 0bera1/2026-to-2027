export function newestFirst(items) {
  return [...items].sort((a,b)=> b.date.localeCompare(a.date))
}

export function wrap(index, length) {
  return ((index % length) + length) % length
}

export function dateLabel(date) {
  const [year, month, day] = date.split('-')
  return new Date(+year, +month-1, +(day || 1)).toLocaleDateString('tr-TR', {
    day:day ? 'numeric' : undefined, month:'long', year:'numeric'
  })
}
