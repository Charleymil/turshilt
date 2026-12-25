import { handleListClaims } from '../_lib/claims.ts'

export async function GET(request: Request): Promise<Response> {
  return handleListClaims(request)
}
