const jsonHeaders = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: jsonHeaders })
}

export function staffAuthorized(request: Request): boolean {
  const expected = process.env.VOUCHER_STAFF_TOKEN?.trim() ?? ''
  if (expected === '') return false

  const header = request.headers.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (token.length === 0 || token.length !== expected.length) return false

  let mismatch = 0
  for (let index = 0; index < expected.length; index += 1) {
    mismatch |= token.charCodeAt(index) ^ expected.charCodeAt(index)
  }
  return mismatch === 0
}

export function clientKey(request: Request): string {
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp.slice(0, 80)

  const hops = (request.headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  const nearest = hops.at(-1)
  return (nearest || 'local').slice(0, 80)
}

export function presentedStaffToken(request: Request): string {
  const header = request.headers.get('authorization') ?? ''
  return header.startsWith('Bearer ') ? header.slice(7).trim() : ''
}
