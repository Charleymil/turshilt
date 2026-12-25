export type ResolvedVideo =
  | { kind: 'youtube'; src: string }
  | { kind: 'mp4'; src: string }
  | { kind: 'none' }

function youtubeIdFromUrl(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '')

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0]
    return id || null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') return url.searchParams.get('v')
    const parts = url.pathname.split('/').filter(Boolean)
    if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
      return parts[1] || null
    }
  }

  return null
}

export function resolveVideoUrl(rawUrl: string): ResolvedVideo {
  const trimmed = rawUrl.trim()
  if (!trimmed) return { kind: 'none' }

  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return { kind: 'none' }

    const youtubeId = youtubeIdFromUrl(url)
    if (youtubeId && /^[\w-]{6,}$/.test(youtubeId)) {
      return {
        kind: 'youtube',
        src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
      }
    }

    if (url.pathname.toLowerCase().endsWith('.mp4')) {
      return { kind: 'mp4', src: url.toString() }
    }
  } catch {
    return { kind: 'none' }
  }

  return { kind: 'none' }
}
