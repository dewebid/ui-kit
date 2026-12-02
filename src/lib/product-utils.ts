/**
 * Helper untuk komponen product/ Component Kit -- versi disederhanakan dari
 *  ~/lib/utils.ts (getMediaUrl) yang aslinya resolve CDN
 * internal Cyclopedia. Di sini return url apa adanya / placeholder.
 */
export function getMediaUrl(path?: string): string {
  if (!path) return '/placeholder.png'
  if (path.startsWith('http') || path.startsWith('/') || path.startsWith('data:')) return path
  return `/${path}`
}

export function formatPrice(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`
}
