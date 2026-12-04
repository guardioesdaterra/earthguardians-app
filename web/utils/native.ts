import pages from './nativePages.json'

export interface NativeBlock {
  t: 'img' | 'h' | 'p' | 'ul' | 'q' | 'btn' | 'cards' | 'acc' | 'marq' | 'hr'
  x?: string
  l?: number
  u?: string
  f?: string
  w?: number
  h?: number
  alt?: string
  cap?: string
  items?: any[]
}
export interface NativePageData { title: string, desc: string, hero: NativeBlock | null, eyebrow: string, heading: string, skipped: Record<string, number>, blocks: NativeBlock[] }

export const nativePages = pages as unknown as Record<string, NativePageData>
export const DONATE_URL = 'https://www.earthguardians.org/donate'

function egPath(url?: string): string | undefined {
  if (!url) return undefined
  try {
    const parsed = new URL(url, 'https://www.earthguardians.org/')
    if (parsed.hostname.replace(/^www\./, '').toLowerCase() !== 'earthguardians.org') return undefined
    return parsed.pathname.replace(/\/+$/, '').toLowerCase()
  } catch { return undefined }
}

/** Slug of an earthguardians.org URL when that page has a native version. */
export function nativeSlug(url?: string): string | undefined {
  const path = egPath(url)
  const slug = path?.split('/').filter(Boolean)[0]
  return path && path === `/${slug}` && slug && slug in nativePages ? slug : undefined
}

export function isDonateUrl(url?: string): boolean {
  return egPath(url) === '/donate'
}

export function isEgUrl(url?: string): boolean {
  return egPath(url) !== undefined && /^https?:/i.test(url || '')
}
