import {
  formatPersonalizedSalutation,
  greetingConfig,
  type VoucherTierId,
} from '../config/greetingConfig'

const ORG_MAX = 120
const NOTE_MAX = 800

export interface GreetingPersonalization {
  organizationName: string
  note: string
  salutation: string
  isPersonalized: boolean
}

export type VoucherSelection =
  | { mode: 'preview' }
  | { mode: 'locked'; tierId: VoucherTierId }
  | { mode: 'hidden' }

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

function sanitizeNote(value: string | null, maxLength: number): string {
  if (!value) return ''
  return Array.from(value)
    .filter((char) => {
      const code = char.charCodeAt(0)
      return char === '\n' || char === '\r' || (code >= 32 && code !== 127)
    })
    .join('')
    .replace(/\r\n/g, '\n')
    .replace(/[^\S\n]+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

export function readPersonalization(search: string): GreetingPersonalization {
  const params = new URLSearchParams(search)
  const organizationName = sanitizeQueryValue(params.get('to'), ORG_MAX)
  const note = sanitizeNote(params.get('note'), NOTE_MAX)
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

export function readVoucherSelection(search: string): VoucherSelection {
  const value = new URLSearchParams(search).get('voucher')
  if (!value) return { mode: 'preview' }
  if (value === 'none') return { mode: 'hidden' }
  if (value === '100' || value === '300' || value === '400') {
    return { mode: 'locked', tierId: value }
  }
  return { mode: 'preview' }
}

export function buildGreetingPath(
  organizationName: string,
  note = '',
  voucher: VoucherTierId | 'none' | '' = '',
  code = '',
): string {
  const params = new URLSearchParams()
  const org = sanitizeQueryValue(organizationName, ORG_MAX)
  const customNote = sanitizeNote(note, NOTE_MAX)
  if (org) params.set('to', org)
  if (customNote) params.set('note', customNote)
  if (voucher) params.set('voucher', voucher)
  if (code) params.set('code', code)
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

export function buildGreetingUrl(
  origin: string,
  organizationName: string,
  note = '',
  voucher: VoucherTierId | 'none' | '' = '',
  code = '',
): string {
  return `${origin.replace(/\/$/, '')}${buildGreetingPath(organizationName, note, voucher, code)}`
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
