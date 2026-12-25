export interface VoucherClaim {
  code: string
  organization: string
  recipientName: string
  contact: string
  amount: string
  amountLabel: string
  note: string
  claimedAt: string
  redeemed: boolean
  redeemedAt: string | null
}

const STORAGE_KEY = 'isa-2027-voucher-claim'
const CODE_PATTERN = /^ISA-2027-[A-Z0-9]{4}$/
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function readVoucherCode(search: string): string {
  const value = new URLSearchParams(search).get('code')?.trim().toUpperCase() ?? ''
  return CODE_PATTERN.test(value) ? value : ''
}

export function createVoucherCode(): string {
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  let suffix = ''
  for (const byte of bytes) suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return `ISA-2027-${suffix}`
}

export function readStoredClaim(): VoucherClaim | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as VoucherClaim
    if (!parsed || !CODE_PATTERN.test(parsed.code)) return null
    return parsed
  } catch {
    return null
  }
}

export function storeClaim(claim: VoucherClaim): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(claim))
}

export async function submitVoucherClaim(input: {
  organization: string
  recipientName: string
  contact: string
  amount: string
  note: string
  preassignedCode?: string
}): Promise<{ claim: VoucherClaim; emailNotified: boolean }> {
  const response = await fetch('/api/vouchers/claim', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  })
  const payload = (await response.json()) as {
    ok?: boolean
    claim?: VoucherClaim
    emailNotified?: boolean
    error?: string
  }
  if (!response.ok || !payload.ok || !payload.claim) {
    throw new Error(payload.error || 'Баталгаажуулалт амжилтгүй боллоо.')
  }
  storeClaim(payload.claim)
  return { claim: payload.claim, emailNotified: Boolean(payload.emailNotified) }
}
