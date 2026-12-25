import { handleIssue } from '../_lib/claims.ts'

export async function POST(request: Request): Promise<Response> {
  return handleIssue(request)
}
