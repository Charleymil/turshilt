import { formatPersonalizedSalutation, greetingConfig } from '../config/greetingConfig'

const ORG_MAX = 120
const NOTE_MAX = 400

export interface GreetingPersonalization {
  organizationName: string
  note: string
  salutation: string
  isPersonalized: boolean
}

function stripControlChars(value: string): string {
  return Array.from(value)
    .filter((char) => {
      const code = char.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')
}

function sanitizeQueryValue(value: string | null, maxLength: number): string {
  if (!value) return ''
  return stripControlChars(value).replace(/\s+/g, ' ').trim().slice(0, maxLength)
}

export function readPersonalization(search: string): GreetingPersonalization {
  const params = new URLSearchParams(search)
  const organizationName = sanitizeQueryValue(params.get('to'), ORG_MAX)
  const note = sanitizeQueryValue(params.get('note'), NOTE_MAX)
  const isPersonalized = organizationName.length > 0

  return {
    organizationName,
    note,
    isPersonalized,
    salutation: isPersonalized
      ? formatPersonalizedSalutation(organizationName)
      : greetingConfig.hero.defaultSalutation,
  }
}

export function buildGreetingPath(organizationName: string, note = ''): string {
  const params = new URLSearchParams()
  const org = sanitizeQueryValue(organizationName, ORG_MAX)
  const customNote = sanitizeQueryValue(note, NOTE_MAX)
  if (org) params.set('to', org)
  if (customNote) params.set('note', customNote)
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

export function buildGreetingUrl(origin: string, organizationName: string, note = ''): string {
  return `${origin.replace(/\/$/, '')}${buildGreetingPath(organizationName, note)}`
}

export function parseOrganizationList(raw: string): string[] {
  const seen = new Set<string>()
  const names: string[] = []

  for (const line of raw.split(/\r?\n/)) {
    const name = sanitizeQueryValue(line, ORG_MAX)
    if (!name) continue
    const key = name.toLocaleLowerCase('mn-MN')
    if (seen.has(key)) continue
    seen.add(key)
    names.push(name)
  }

  return names
}
