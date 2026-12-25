import { sql } from './db.ts'

const WINDOW = "10 minutes"

export async function allowRequest(
  kind: string,
  clientKey: string,
  perClient: number,
  globalLimit: number,
): Promise<boolean> {
  await sql(`delete from request_limits where attempted_at < now() - interval '${WINDOW}'`)
  const clientRows = await sql<{ count: string }>(
    `select count(*)::text as count
     from request_limits
     where kind = $1
       and client_key = $2
       and attempted_at > now() - interval '${WINDOW}'`,
    [kind, clientKey],
  )
  if (Number(clientRows[0]?.count ?? 0) >= perClient) return false

  const totalRows = await sql<{ count: string }>(
    `select count(*)::text as count
     from request_limits
     where kind = $1
       and attempted_at > now() - interval '${WINDOW}'`,
    [kind],
  )
  if (Number(totalRows[0]?.count ?? 0) >= globalLimit) return false

  await sql(`insert into request_limits (kind, client_key) values ($1, $2)`, [kind, clientKey])
  return true
}

export async function clearRequests(kind: string, clientKey: string): Promise<void> {
  await sql(`delete from request_limits where kind = $1 and client_key = $2`, [kind, clientKey])
}
