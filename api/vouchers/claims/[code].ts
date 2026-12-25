import { handleRedeem } from '../../_lib/claims.ts'

export async function PATCH(
  request: Request,
  context?: { params?: { code?: string } },
): Promise<Response> {
  const fromPath = new URL(request.url).pathname.split('/').filter(Boolean).at(-1) ?? ''
  return handleRedeem(request, context?.params?.code || fromPath)
}
