/** Simple unique ID generator (browser-compatible) */
export function nanoid(length: number = 10): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  for (let i = 0; i < length; i++) {
    id += chars[bytes[i] % chars.length]
  }
  return id
}
