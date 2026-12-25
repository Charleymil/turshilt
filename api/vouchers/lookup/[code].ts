import { handleLookup } from '../../_lib/claims.ts'

export async function GET(
  request: Request,
  context?: { params?: { code?: string } },
): Promise<Response> {
  const fromPath = new URL(request.url).pathname.split('/').filter(Boolean).at(-1) ?? ''
  return handleLookup(request, context?.params?.code || fromPath)
}
