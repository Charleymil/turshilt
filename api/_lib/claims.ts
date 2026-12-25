import { randomBytes } from 'node:crypto'
import { sql } from './db.ts'
import { notifyTraining } from './email.ts'
import { clientKey, json, presentedStaffToken, staffAuthorized } from './http.ts'
import { allowRequest, clearRequests } from './limits.ts'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_PATTERN = /^ISA-2027-[A-Z0-9]{6}$/
const AMOUNTS = {
  '100': '100,000₮',
  '300': '300,000₮',
  '400': '400,000₮',
} as const

type AmountId = keyof typeof AMOUNTS
type VoucherStatus = 'issued' | 'claimed' | 'redeemed'

interface ClaimRow {
  code: string
  organization: string
  recipient_name: string | null
  contact: string | null
  amount: string
  note: string | null
  status: string
  issued_at: string | Date
  claimed_at: string | Date | null
  redeemed: boolean
  redeemed_at: string | Date | null
}

export interface ClaimRecord {
  code: string
  organization: string
  recipientName: string
  contact: string
  amount: AmountId
  amountLabel: string
  note: string
  status: VoucherStatus
  issuedAt: string
  claimedAt: string
  redeemed: boolean
  redeemedAt: string | null
}

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return Array.from(value)
    .filter((char) => {
      const code = char.charCodeAt(0)
      return code >= 32 && code !== 127
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function amountId(value: unknown): AmountId | '' {
  const raw = clean(value, 32).replaceAll(',', '').replaceAll('₮', '').replaceAll(' ', '')
  if (raw === '100' || raw === '100000') return '100'
  if (raw === '300' || raw === '300000') return '300'
  if (raw === '400' || raw === '400000') return '400'
  return ''
}

function iso(value: string | Date | null): string | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function statusOf(row: ClaimRow): VoucherStatus {
  if (row.redeemed || row.status === 'redeemed') return 'redeemed'
  if (row.status === 'issued') return 'issued'
  return 'claimed'
}

function toClaim(row: ClaimRow): ClaimRecord {
  const amount = amountId(row.amount) || '100'
  return {
    code: row.code,
    organization: row.organization,
    recipientName: row.recipient_name ?? '',
    contact: row.contact ?? '',
    amount,
    amountLabel: AMOUNTS[amount],
    note: row.note ?? '',
    status: statusOf(row),
    issuedAt: iso(row.issued_at) ?? new Date().toISOString(),
    claimedAt: iso(row.claimed_at) ?? '',
    redeemed: Boolean(row.redeemed),
    redeemedAt: iso(row.redeemed_at),
  }
}

function newCode(): string {
  const bytes = randomBytes(6)
  let suffix = ''
  for (const byte of bytes) suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length]
  return `ISA-2027-${suffix}`
}

const claimColumns = `code, organization, recipient_name, contact, amount, note, status, issued_at, claimed_at, redeemed, redeemed_at`

const RATE_LIMIT_MESSAGE = 'Хэт олон хүсэлт илгээлээ. Түр хүлээгээд дахин оролдоно уу.'

async function allowClaim(request: Request): Promise<boolean> {
  return allowRequest('claim', clientKey(request), 8, 200)
}

async function requireStaff(request: Request): Promise<Response | null> {
  const key = clientKey(request)
  if (!(await allowRequest('staff-check', key, 30, 300))) {
    return json({ ok: false, error: RATE_LIMIT_MESSAGE }, 429)
  }
  if (staffAuthorized(request)) {
    await clearRequests('staff-fail', key)
    return null
  }
  if (presentedStaffToken(request)) {
    if (!(await allowRequest('staff-fail', key, 5, 40))) {
      return json({ ok: false, error: RATE_LIMIT_MESSAGE }, 429)
    }
  }
  return json({ ok: false, error: 'unauthorized' }, 401)
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(length) && length > 4000) return null
  try {
    const body = (await request.json()) as unknown
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null
    return body as Record<string, unknown>
  } catch {
    return null
  }
}

export async function handleIssue(request: Request): Promise<Response> {
  const denied = await requireStaff(request)
  if (denied) return denied

  const body = await readJson(request)
  if (!body) return json({ ok: false, error: 'Хүсэлт буруу байна.' }, 400)

  const organization = clean(body.organization, 120)
  const amount = amountId(body.amount)
  if (!organization || !amount) {
    return json({ ok: false, error: 'Байгууллага болон дүнг сонгоно уу.' }, 400)
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = newCode()
    try {
      const rows = await sql<ClaimRow>(
        `insert into voucher_claims (code, organization, amount, status, issued_at, recipient_name, contact, note, claimed_at, redeemed)
         values ($1, $2, $3, 'issued', now(), null, null, '', null, false)
         returning ${claimColumns}`,
        [code, organization, amount],
      )
      const claim = toClaim(rows[0])
      return json({ ok: true, code: claim.code, organization: claim.organization, amount: claim.amount })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      const duplicate = message.includes('duplicate') || message.includes('unique') || message.includes('voucher_claims_pkey')
      if (duplicate) continue
      return json({ ok: false, error: 'Эрхийн бичиг үүсгэж чадсангүй.' }, 500)
    }
  }

  return json({ ok: false, error: 'Шинэ код үүсгэж чадсангүй.' }, 500)
}

export async function handleLookup(request: Request, codeParam: string): Promise<Response> {
  if (!(await allowRequest('lookup', clientKey(request), 30, 400))) {
    return json({ ok: false, error: RATE_LIMIT_MESSAGE }, 429)
  }

  const code = clean(codeParam, 20).toUpperCase()
  if (!CODE_PATTERN.test(code)) return json({ ok: false, error: 'not_found' }, 404)

  const rows = await sql<ClaimRow>(
    `select ${claimColumns} from voucher_claims where code = $1`,
    [code],
  )
  if (!rows[0]) return json({ ok: false, error: 'not_found' }, 404)

  const claim = toClaim(rows[0])
  return json({
    ok: true,
    code: claim.code,
    organization: claim.organization,
    amount: claim.amount,
    status: claim.status,
    claimedAt: claim.claimedAt || null,
  })
}

export async function handleClaim(request: Request): Promise<Response> {
  if (!(await allowClaim(request))) {
    return json({ ok: false, error: RATE_LIMIT_MESSAGE }, 429)
  }

  const body = await readJson(request)
  if (!body) return json({ ok: false, error: 'Хүсэлт буруу байна.' }, 400)

  const recipientName = clean(body.recipientName, 80)
  const contact = clean(body.contact, 120)
  const note = clean(body.note, 200)
  const code = clean(body.code ?? body.preassignedCode, 20).toUpperCase()

  if (!recipientName || !contact || !code) {
    return json({ ok: false, error: 'Нэр, холбоо барих мэдээлэл, кодыг бөглөнө үү.' }, 400)
  }
  if (!CODE_PATTERN.test(code)) {
    return json({ ok: false, error: 'not_found' }, 404)
  }

  const existing = await sql<ClaimRow>(
    `select ${claimColumns} from voucher_claims where code = $1`,
    [code],
  )
  if (!existing[0]) return json({ ok: false, error: 'not_found' }, 404)
  if (statusOf(existing[0]) !== 'issued') {
    return json({ ok: false, error: 'Энэ код аль хэдийн бүртгэгдсэн байна.' }, 409)
  }

  const rows = await sql<ClaimRow>(
    `update voucher_claims
     set recipient_name = $2,
         contact = $3,
         note = $4,
         status = 'claimed',
         claimed_at = now()
     where code = $1
       and status = 'issued'
     returning ${claimColumns}`,
    [code, recipientName, contact, note],
  )
  if (!rows[0]) {
    return json({ ok: false, error: 'Энэ код аль хэдийн бүртгэгдсэн байна.' }, 409)
  }

  const claim = toClaim(rows[0])
  const emailNotified = await notifyTraining({
    code: claim.code,
    organization: claim.organization,
    recipientName: claim.recipientName,
    contact: claim.contact,
    amountLabel: claim.amountLabel,
    note: claim.note,
    claimedAt: claim.claimedAt,
  })
  return json({ ok: true, claim, emailNotified })
}

export async function handleListClaims(request: Request): Promise<Response> {
  const denied = await requireStaff(request)
  if (denied) return denied
  const rows = await sql<ClaimRow>(
    `select ${claimColumns}
     from voucher_claims
     order by issued_at desc`,
  )
  return json({ ok: true, claims: rows.map(toClaim) })
}

export async function handleRedeem(request: Request, codeParam: string): Promise<Response> {
  const denied = await requireStaff(request)
  if (denied) return denied
  const code = clean(codeParam, 20).toUpperCase()
  if (!CODE_PATTERN.test(code)) return json({ ok: false, error: 'Код буруу байна.' }, 400)

  const body = await readJson(request)
  if (!body || typeof body.redeemed !== 'boolean') {
    return json({ ok: false, error: 'Төлөв буруу байна.' }, 400)
  }

  const rows = await sql<ClaimRow>(
    `update voucher_claims
     set redeemed = $2,
         redeemed_at = case when $2 then now() else null end,
         status = case when $2 then 'redeemed' else 'claimed' end
     where code = $1
       and status <> 'issued'
     returning ${claimColumns}`,
    [code, body.redeemed],
  )
  if (!rows[0]) return json({ ok: false, error: 'Код олдсонгүй.' }, 404)
  return json({ ok: true, claim: toClaim(rows[0]) })
}

export async function routeApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/+$/, '') || '/'
  if (path === '/api/vouchers/issue' && request.method === 'POST') return handleIssue(request)
  if (path === '/api/vouchers/claim' && request.method === 'POST') return handleClaim(request)
  if (path === '/api/vouchers/claims' && request.method === 'GET') return handleListClaims(request)
  const lookup = path.match(/^\/api\/vouchers\/lookup\/([^/]+)$/)
  if (lookup && request.method === 'GET') {
    return handleLookup(request, decodeURIComponent(lookup[1]))
  }
  const redeem = path.match(/^\/api\/vouchers\/claims\/([^/]+)$/)
  if (redeem && request.method === 'PATCH') {
    return handleRedeem(request, decodeURIComponent(redeem[1]))
  }
  if (path.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)
  return null
}
