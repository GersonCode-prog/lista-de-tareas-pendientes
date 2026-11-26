const COLORS = ['#0c66e4', '#1f845a', '#ae2e24', '#6e5dc6', '#a54800', '#206a83', '#943d73', '#5b7f24']

export function initials(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const second = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? ''
  return (first + second).toUpperCase()
}

export function avatarColor(name) {
  let hash = 0
  for (const char of String(name ?? '')) hash = (hash * 31 + char.codePointAt(0)) >>> 0
  return COLORS[hash % COLORS.length]
}
