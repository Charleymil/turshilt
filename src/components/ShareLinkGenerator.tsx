import { useMemo, useRef, useState } from 'react'
import { greetingConfig } from '../config/greetingConfig'
import {
  buildGreetingPath,
  buildGreetingUrl,
  parseOrganizationList,
} from '../lib/personalization'
import type { VoucherTierId } from '../config/greetingConfig'

interface GeneratedLink {
  organizationName: string
  path: string
  url: string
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
  const resultsRef = useRef<HTMLDivElement | null>(null)

  const origin = useMemo(() => window.location.origin, [])

  const generate = () => {
    const names = [
      ...parseOrganizationList(singleName),
      ...parseOrganizationList(bulk),
    ]
    const unique = parseOrganizationList(names.join('\n'))
    const next = unique.map((organizationName) => ({
      organizationName,
      path: buildGreetingPath(organizationName, note, voucher),
      url: buildGreetingUrl(origin, organizationName, note, voucher),
    }))
    setLinks(next)
    setPreviewPath(next[0]?.path ?? '')
    setCopiedKey('')
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(''), 1800)
    } catch {
      setCopiedKey('')
    }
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
          {share.noteLabel}
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={share.notePlaceholder}
            rows={3}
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
                      onClick={() => setPreviewPath(link.path)}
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
