import { randomInt } from 'node:crypto'
import { sql } from './db.ts'
import { notifyTraining } from './email.ts'
import { clientKey, json, staffAuthorized } from './http.ts'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_PATTERN = /^ISA-2027-[A-Z0-9]{4}$/
const AMOUNTS = {
  '100': '100,000₮',
  '300': '300,000₮',
  '400': '400,000₮',
} as const

type AmountId = keyof typeof AMOUNTS

interface ClaimRow {
  code: string
  organization: string
  recipient_name: string
  contact: string
  amount: string
  note: string
  claimed_at: string | Date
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

function toClaim(row: ClaimRow): ClaimRecord {
  const amount = amountId(row.amount) || '100'
  return {
    code: row.code,
    organization: row.organization,
    recipientName: row.recipient_name,
    contact: row.contact,
    amount,
    amountLabel: AMOUNTS[amount],
    note: row.note,
    claimedAt: iso(row.claimed_at) ?? new Date().toISOString(),
    redeemed: Boolean(row.redeemed),
    redeemedAt: iso(row.redeemed_at),
  }
}

function newCode(): string {
  let suffix = ''
  for (let index = 0; index < 4; index += 1) {
    suffix += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  }
  return `ISA-2027-${suffix}`
}

async function allowClaim(request: Request): Promise<boolean> {
  const key = clientKey(request)
  await sql(`delete from voucher_claim_attempts where attempted_at < now() - interval '10 minutes'`)
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count
     from voucher_claim_attempts
     where client_key = $1
       and attempted_at > now() - interval '10 minutes'`,
    [key],
  )
  if (Number(rows[0]?.count ?? 0) >= 8) return false
  const total = await sql<{ count: string }>(
    `select count(*)::text as count
     from voucher_claim_attempts
     where attempted_at > now() - interval '10 minutes'`,
  )
  if (Number(total[0]?.count ?? 0) >= 40) return false
  await sql(`insert into voucher_claim_attempts (client_key) values ($1)`, [key])
  return true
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

export async function handleClaim(request: Request): Promise<Response> {
  if (!(await allowClaim(request))) {
    return json({ ok: false, error: 'Хэт олон хүсэлт илгээлээ. Түр хүлээгээд дахин оролдоно уу.' }, 429)
  }

  const body = await readJson(request)
  if (!body) return json({ ok: false, error: 'Хүсэлт буруу байна.' }, 400)

  const organization = clean(body.organization, 120)
  const recipientName = clean(body.recipientName, 80)
  const contact = clean(body.contact, 120)
  const note = clean(body.note, 200)
  const amount = amountId(body.amount)
  const preassigned = clean(body.preassignedCode, 16).toUpperCase()

  if (!organization || !recipientName || !contact || !amount) {
    return json({ ok: false, error: 'Байгууллага, нэр, холбоо барих мэдээлэл, дүнг бөглөнө үү.' }, 400)
  }
  if (preassigned && !CODE_PATTERN.test(preassigned)) {
    return json({ ok: false, error: 'Эрхийн бичгийн код буруу байна.' }, 400)
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = preassigned || newCode()
    try {
      const rows = await sql<ClaimRow>(
        `insert into voucher_claims (code, organization, recipient_name, contact, amount, note)
         values ($1, $2, $3, $4, $5, $6)
         returning code, organization, recipient_name, contact, amount, note, claimed_at, redeemed, redeemed_at`,
        [code, organization, recipientName, contact, amount, note],
      )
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
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      const duplicate = message.includes('duplicate') || message.includes('unique') || message.includes('voucher_claims_pkey')
      if (duplicate && preassigned) {
        return json({ ok: false, error: 'Энэ код аль хэдийн бүртгэгдсэн байна.' }, 409)
      }
      if (duplicate) continue
      return json({ ok: false, error: 'Баталгаажуулалтыг хадгалж чадсангүй.' }, 500)
    }
  }

  return json({ ok: false, error: 'Шинэ код үүсгэж чадсангүй.' }, 500)
}

export async function handleListClaims(request: Request): Promise<Response> {
  if (!staffAuthorized(request)) {
    return json({ ok: false, error: 'unauthorized' }, 401)
  }
  const rows = await sql<ClaimRow>(
    `select code, organization, recipient_name, contact, amount, note, claimed_at, redeemed, redeemed_at
     from voucher_claims
     order by claimed_at desc`,
  )
  return json({ ok: true, claims: rows.map(toClaim) })
}

export async function handleRedeem(request: Request, codeParam: string): Promise<Response> {
  if (!staffAuthorized(request)) {
    return json({ ok: false, error: 'unauthorized' }, 401)
  }
  const code = clean(codeParam, 16).toUpperCase()
  if (!CODE_PATTERN.test(code)) return json({ ok: false, error: 'Код буруу байна.' }, 400)

  const body = await readJson(request)
  if (!body || typeof body.redeemed !== 'boolean') {
    return json({ ok: false, error: 'Төлөв буруу байна.' }, 400)
  }

  const rows = await sql<ClaimRow>(
    `update voucher_claims
     set redeemed = $2,
         redeemed_at = case when $2 then now() else null end
     where code = $1
     returning code, organization, recipient_name, contact, amount, note, claimed_at, redeemed, redeemed_at`,
    [code, body.redeemed],
  )
  if (!rows[0]) return json({ ok: false, error: 'Код олдсонгүй.' }, 404)
  return json({ ok: true, claim: toClaim(rows[0]) })
}

export async function routeApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/+$/, '') || '/'
  if (path === '/api/vouchers/claim' && request.method === 'POST') return handleClaim(request)
  if (path === '/api/vouchers/claims' && request.method === 'GET') return handleListClaims(request)
  const redeem = path.match(/^\/api\/vouchers\/claims\/([^/]+)$/)
  if (redeem && request.method === 'PATCH') {
    return handleRedeem(request, decodeURIComponent(redeem[1]))
  }
  if (path.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)
  return null
}
