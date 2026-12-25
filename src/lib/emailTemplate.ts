import { greetingConfig, type VoucherTierId } from '../config/greetingConfig'

export interface GreetingEmailInput {
  organizationName: string
  note: string
  voucher: VoucherTierId | 'none'
  greetingUrl: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function noteHtml(note: string): string {
  return escapeHtml(note).replace(/\n/g, '<br />')
}

export function buildGreetingEmailSubject(organizationName: string): string {
  const { email } = greetingConfig.share
  if (organizationName) {
    return email.subjectWithName.replace('{org}', organizationName)
  }
  return email.subjectDefault
}

export function buildGreetingEmailPlain(input: GreetingEmailInput): string {
  const { email } = greetingConfig.share
  const salutation = input.organizationName
    ? email.salutation.replace('{org}', input.organizationName)
    : greetingConfig.hero.defaultSalutation
  const body = input.note || greetingConfig.letter.paragraphs.join('\n\n')
  const voucherLine =
    input.voucher === 'none' ? '' : `\n\n${email.voucherMention}`
  const cta = input.voucher === 'none' ? email.ctaWithoutVoucher : email.ctaWithVoucher

  return [
    salutation,
    '',
    body + voucherLine,
    '',
    `${cta}: ${input.greetingUrl}`,
    '',
    greetingConfig.letter.signature.closing,
    email.directorName,
    email.directorTitle,
    email.signatureName,
    `${email.signatureEmail} · ${email.signatureWebsite}`,
    email.signatureAddress,
  ].join('\n')
}

export function buildGreetingEmailHtml(input: GreetingEmailInput): string {
  const { email, brand } = { email: greetingConfig.share.email, brand: greetingConfig.brand }
  const origin = greetingConfig.share.publicOrigin.replace(/\/$/, '')
  const logoUrl = `${origin}${brand.logoLight}`
  const signatureUrl = `${origin}${email.signatureImageUrl}`
  const salutation = escapeHtml(
    input.organizationName
      ? email.salutation.replace('{org}', input.organizationName)
      : greetingConfig.hero.defaultSalutation,
  )
  const body = input.note
    ? noteHtml(input.note)
    : greetingConfig.letter.paragraphs
        .map(
          (paragraph) =>
            `<p style="margin:0 0 18px;color:#16324d;font-size:15px;line-height:1.7;">${escapeHtml(paragraph)}</p>`,
        )
        .join('')
  const voucherBlock =
    input.voucher === 'none'
      ? ''
      : `<p style="margin:0 0 18px;color:#16324d;font-size:15px;line-height:1.7;">${escapeHtml(email.voucherMention)}</p>`
  const cta = input.voucher === 'none' ? email.ctaWithoutVoucher : email.ctaWithVoucher
  const safeUrl = escapeHtml(input.greetingUrl)

  return `<!DOCTYPE html>
<html lang="mn">
  <body style="margin:0;padding:0;background:#f4f7fb;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #d6e4f0;">
            <tr>
              <td style="height:6px;background:#005D93;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 32px 8px;">
                <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(brand.logoAlt)}" width="168" height="71" style="display:block;border:0;width:168px;height:auto;" />
              </td>
            </tr>
            <tr>
              <td style="padding:12px 32px 8px;font-family:Arial,Helvetica,sans-serif;">
                <p style="margin:0 0 16px;color:#023667;font-size:18px;line-height:1.5;font-weight:700;">${salutation}</p>
                ${input.note ? `<p style="margin:0 0 18px;color:#16324d;font-size:15px;line-height:1.7;">${body}</p>` : body}
                ${voucherBlock}
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
                  <tr>
                    <td style="background:#005D93;border-radius:999px;">
                      <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;text-decoration:none;">${escapeHtml(cta)}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px 28px;border-top:1px solid #e6eef5;font-family:Arial,Helvetica,sans-serif;color:#4d647a;font-size:13px;line-height:1.6;">
                <p style="margin:0 0 8px;color:#16324d;">${escapeHtml(greetingConfig.letter.signature.closing)}</p>
                <img src="${escapeHtml(signatureUrl)}" alt="${escapeHtml(email.directorName)}" height="42" style="display:block;height:42px;width:auto;margin:8px 0 4px;border:0;" />
                <strong style="color:#023667;">${escapeHtml(email.directorName)}</strong><br />
                ${escapeHtml(email.directorTitle)}<br />
                <strong style="color:#023667;">${escapeHtml(email.signatureName)}</strong><br />
                <a href="mailto:${escapeHtml(email.signatureEmail)}" style="color:#005D93;text-decoration:none;">${escapeHtml(email.signatureEmail)}</a>
                ·
                <a href="${escapeHtml(email.signatureWebsite)}" style="color:#005D93;text-decoration:none;">${escapeHtml(email.signatureWebsite)}</a><br />
                ${escapeHtml(email.signatureAddress)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

export async function copyRichEmail(html: string, plain: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        }),
      ])
      return true
    }
  } catch {
    // Fall through to the selection-based copy.
  }

  const container = document.createElement('div')
  container.setAttribute('contenteditable', 'true')
  container.style.position = 'fixed'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.innerHTML = html
  document.body.appendChild(container)

  const selection = window.getSelection()
  const range = document.createRange()
  range.selectNodeContents(container)
  selection?.removeAllRanges()
  selection?.addRange(range)

  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    copied = false
  }

  selection?.removeAllRanges()
  container.remove()
  return copied
}
