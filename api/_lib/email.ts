export interface ClaimEmail {
  code: string
  organization: string
  recipientName: string
  contact: string
  amountLabel: string
  note: string
  claimedAt: string
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function emailText(claim: ClaimEmail): string {
  return [
    'Эрхийн бичиг хүлээн авсан баталгаа',
    '',
    `Код: ${claim.code}`,
    `Байгууллага: ${claim.organization}`,
    `Хүлээн авсан хүн: ${claim.recipientName}`,
    `Холбоо барих: ${claim.contact}`,
    `Дүн: ${claim.amountLabel}`,
    `Тэмдэглэл: ${claim.note || '—'}`,
    `Огноо: ${claim.claimedAt}`,
  ].join('\n')
}

function emailHtml(claim: ClaimEmail): string {
  const rows = [
    ['Код', claim.code],
    ['Байгууллага', claim.organization],
    ['Хүлээн авсан хүн', claim.recipientName],
    ['Холбоо барих', claim.contact],
    ['Дүн', claim.amountLabel],
    ['Тэмдэглэл', claim.note || '—'],
    ['Огноо', claim.claimedAt],
  ]
  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 10px;color:#5b6b7c">${escapeHtml(label)}</td><td style="padding:6px 10px;font-weight:700">${escapeHtml(value)}</td></tr>`,
    )
    .join('')
  return `<div style="font-family:Arial,sans-serif;color:#102033"><h2>Эрхийн бичиг хүлээн авсан баталгаа</h2><table>${body}</table></div>`
}

export async function notifyTraining(claim: ClaimEmail): Promise<boolean> {
  const subject = `Эрхийн бичиг хүлээн авсан: ${claim.code}`
  const text = emailText(claim)
  const html = emailHtml(claim)
  const from = process.env.SMTP_FROM?.trim() || 'ISA <training@isa.edu.mn>'

  const resendKey = process.env.RESEND_API_KEY?.trim() ?? ''
  if (resendKey !== '') {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${resendKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: ['training@isa.edu.mn'],
          subject,
          text,
          html,
        }),
      })
      return response.ok
    } catch {
      return false
    }
  }

  const host = process.env.SMTP_HOST?.trim() ?? ''
  const user = process.env.SMTP_USER?.trim() ?? ''
  const pass = process.env.SMTP_PASS ?? ''
  if (host === '' || user === '' || pass === '') return false

  try {
    const nodemailer = await import('nodemailer')
    const port = Number(process.env.SMTP_PORT?.trim() || '587')
    const transport = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 587,
      secure: port === 465,
      auth: { user, pass },
    })
    await transport.sendMail({
      from,
      to: 'training@isa.edu.mn',
      subject,
      text,
      html,
    })
    return true
  } catch {
    return false
  }
}
