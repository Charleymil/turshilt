export interface VoucherClaim {
  code: string
  organization: string
  recipientName: string
  contact: string
  amount: string
  amountLabel: string
  note: string
  status?: string
  claimedAt: string
  redeemed: boolean
  redeemedAt: string | null
}

export interface VoucherLookup {
  code: string
  organization: string
  amount: string
  status: string
  claimedAt: string | null
}

const STORAGE_KEY = 'isa-2027-voucher-claim'
export const STAFF_TOKEN_KEY = 'isa-voucher-staff-token'
export const STAFF_TOKEN_LATIN_HINT =
  'Ажилтны түлхүүрт зөвхөн латин үсэг, тоо, тэмдэгт ашиглана уу.'
const CODE_PATTERN = /^ISA-2027-[A-Z0-9]{6}$/

export function normalizeStaffToken(value: string): string {
  return value.trim()
}

export function staffTokenProblem(value: string): string | null {
  const token = normalizeStaffToken(value)
  if (!token) return null
  for (const char of token) {
    if (char.charCodeAt(0) > 127) return STAFF_TOKEN_LATIN_HINT
  }
  return null
}

export function staffAuthHeaders(staffToken: string): Record<string, string> {
  const token = normalizeStaffToken(staffToken)
  const problem = staffTokenProblem(token)
  if (problem) throw new Error(problem)
  return token ? { authorization: `Bearer ${token}` } : {}
}

export function readVoucherCode(search: string): string {
  const value = new URLSearchParams(search).get('code')?.trim().toUpperCase() ?? ''
  return CODE_PATTERN.test(value) ? value : ''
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

export async function lookupVoucher(code: string): Promise<VoucherLookup | null> {
  const response = await fetch(`/api/vouchers/lookup/${encodeURIComponent(code)}`)
  if (response.status === 404) return null
  const payload = (await response.json()) as VoucherLookup & { ok?: boolean }
  if (!response.ok || !payload.ok || !payload.code) return null
  return payload
}

export async function issueVoucher(input: {
  organization: string
  amount: string
  staffToken: string
}): Promise<{ code: string; organization: string; amount: string }> {
  const response = await fetch('/api/vouchers/issue', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...staffAuthHeaders(input.staffToken),
    },
    body: JSON.stringify({ organization: input.organization, amount: input.amount }),
  })
  const payload = (await response.json()) as {
    ok?: boolean
    code?: string
    organization?: string
    amount?: string
    error?: string
  }
  if (!response.ok || !payload.ok || !payload.code || !payload.organization || !payload.amount) {
    throw new Error(payload.error || 'Эрхийн бичиг үүсгэж чадсангүй.')
  }
  return { code: payload.code, organization: payload.organization, amount: payload.amount }
}

export async function submitVoucherClaim(input: {
  recipientName: string
  contact: string
  note: string
  code: string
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
