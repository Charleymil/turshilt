import { useMemo, useRef, useState } from 'react'
import { greetingConfig } from '../config/greetingConfig'
import {
  buildGreetingPath,
  buildGreetingUrl,
  parseOrganizationList,
} from '../lib/personalization'
import type { VoucherTierId } from '../config/greetingConfig'
import { createVoucherCode } from '../lib/voucherClaim'
import {
  buildGreetingEmailHtml,
  buildGreetingEmailPlain,
  buildGreetingEmailSubject,
  copyRichEmail,
} from '../lib/emailTemplate'

interface GeneratedLink {
  organizationName: string
  path: string
  url: string
  publicUrl: string
  code: string
}

function safeDecode(url: string): string {
  try {
    return decodeURI(url)
  } catch {
    return url
  }
}

export function ShareLinkGenerator() {
  const { share } = greetingConfig
  const [singleName, setSingleName] = useState('')
  const [note, setNote] = useState('')
  const [voucher, setVoucher] = useState<VoucherTierId | 'none'>('none')
  const [bulk, setBulk] = useState('')
  const [links, setLinks] = useState<GeneratedLink[]>([])
  const [copiedKey, setCopiedKey] = useState('')
  const [previewPath, setPreviewPath] = useState('')
  const [emailOrg, setEmailOrg] = useState('')
  const [generatedNote, setGeneratedNote] = useState('')
  const [generatedVoucher, setGeneratedVoucher] = useState<VoucherTierId | 'none'>('none')
  const resultsRef = useRef<HTMLDivElement | null>(null)

  const origin = useMemo(() => window.location.origin, [])
  const activeLink = links.find((link) => link.organizationName === emailOrg) ?? links[0]
  const emailSubject = activeLink ? buildGreetingEmailSubject(activeLink.organizationName) : ''
  const emailHtml = activeLink
    ? buildGreetingEmailHtml({
        organizationName: activeLink.organizationName,
        note: generatedNote,
        voucher: generatedVoucher,
        greetingUrl: activeLink.publicUrl,
      })
    : ''
  const emailPlain = activeLink
    ? buildGreetingEmailPlain({
        organizationName: activeLink.organizationName,
        note: generatedNote,
        voucher: generatedVoucher,
        greetingUrl: activeLink.publicUrl,
      })
    : ''

  const generate = () => {
    const names = [
      ...parseOrganizationList(singleName),
      ...parseOrganizationList(bulk),
    ]
    const unique = parseOrganizationList(names.join('\n'))
    const next = unique.map((organizationName) => {
      const code = voucher === 'none' ? '' : createVoucherCode()
      return {
        organizationName,
        code,
        path: buildGreetingPath(organizationName, note, voucher, code),
        url: buildGreetingUrl(origin, organizationName, note, voucher, code),
        publicUrl: buildGreetingUrl(share.publicOrigin, organizationName, note, voucher, code),
      }
    })
    setLinks(next)
    setPreviewPath(next[0]?.path ?? '')
    setEmailOrg(next[0]?.organizationName ?? '')
    setGeneratedNote(note)
    setGeneratedVoucher(voucher)
    setCopiedKey('')
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const markCopied = (key: string) => {
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey(''), 2800)
  }

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      markCopied(key)
    } catch {
      setCopiedKey('')
    }
  }

  const copyEmail = async () => {
    if (!emailHtml) return
    const copied = await copyRichEmail(emailHtml, emailPlain)
    if (copied) markCopied('email')
    else setCopiedKey('')
  }

  return (
    <div className="share-layout">
      <form
        className="share-form"
        onSubmit={(event) => {
          event.preventDefault()
          generate()
        }}
      >
        <label>
          {share.singleLabel}
          <input
            value={singleName}
            onChange={(event) => setSingleName(event.target.value)}
            placeholder={share.singlePlaceholder}
            autoComplete="organization"
          />
        </label>

        <label>
          {share.voucherLabel}
          <select
            value={voucher}
            onChange={(event) => setVoucher(event.target.value as VoucherTierId | 'none')}
          >
            <option value="none">{share.voucherNone}</option>
            {greetingConfig.voucher.tiers.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.amountLabel}
              </option>
            ))}
          </select>
        </label>

        <label>
          {share.noteLabel}
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={share.notePlaceholder}
            rows={6}
          />
        </label>

        <label>
          {share.bulkLabel}
          <textarea
            value={bulk}
            onChange={(event) => setBulk(event.target.value)}
            placeholder={share.bulkPlaceholder}
            rows={7}
          />
          <small>{share.bulkHint}</small>
        </label>

        <button className="btn btn-primary" type="submit">
          {share.generateLabel}
        </button>
      </form>

      <div className="share-results" ref={resultsRef}>
        {links.length === 0 ? (
          <p className="share-empty">{share.emptyState}</p>
        ) : (
          <>
            <div className="share-toolbar">
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => copyText(links.map((link) => link.url).join('\n'), 'all')}
              >
                {copiedKey === 'all' ? share.copiedLabel : share.copyAllLabel}
              </button>
            </div>
            <ul className="share-list">
              {links.map((link) => (
                <li key={link.organizationName}>
                  <div>
                    <strong>{link.organizationName}</strong>
                    {link.code ? <code>{link.code}</code> : null}
                    <code>{safeDecode(link.url)}</code>
                  </div>
                  <div className="share-item-actions">
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => copyText(link.url, link.organizationName)}
                    >
                      {copiedKey === link.organizationName ? share.copiedLabel : share.copyLabel}
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => {
                        setPreviewPath(link.path)
                        setEmailOrg(link.organizationName)
                      }}
                    >
                      {share.previewLabel}
                    </button>
                    <a className="btn btn-primary" href={link.path} target="_blank" rel="noreferrer">
                      {share.openLabel}
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            {activeLink ? (
              <div className="share-email">
                <div className="share-email-subject">
                  <div>
                    <p className="share-email-label">{share.emailPreviewLabel}</p>
                    <strong>{emailSubject}</strong>
                  </div>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => copyText(emailSubject, 'subject')}
                  >
                    {copiedKey === 'subject' ? share.copiedLabel : share.copySubjectLabel}
                  </button>
                </div>
                <iframe
                  className="share-email-frame"
                  title={share.emailPreviewLabel}
                  srcDoc={emailHtml}
                />
                <button className="btn btn-primary" type="button" onClick={copyEmail}>
                  {copiedKey === 'email' ? share.emailCopiedLabel : share.copyEmailLabel}
                </button>
              </div>
            ) : null}
          </>
        )}

        {previewPath ? (
          <div className="share-preview">
            <p>{share.previewLabel}</p>
            <iframe title={share.previewLabel} src={previewPath} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
