import { useEffect, useMemo, useState } from 'react'
import { greetingConfig } from '../config/greetingConfig'
import {
  normalizeStaffToken,
  staffAuthHeaders,
  staffTokenProblem,
  STAFF_TOKEN_KEY,
  STAFF_TOKEN_LATIN_HINT,
  type VoucherClaim,
} from '../lib/voucherClaim'

const TOKEN_KEY = STAFF_TOKEN_KEY

function formatWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('mn-MN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

export function VoucherClaimsTable() {
  const copy = greetingConfig.share.claims
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? '')
  const [draftToken, setDraftToken] = useState('')
  const [claims, setClaims] = useState<VoucherClaim[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [pendingCode, setPendingCode] = useState('')

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('mn-MN')
    if (!needle) return claims
    return claims.filter((claim) => {
      const haystack = `${claim.code} ${claim.organization}`.toLocaleLowerCase('mn-MN')
      return haystack.includes(needle)
    })
  }, [claims, query])

  const loadClaims = async (staffToken: string) => {
    const tokenValue = normalizeStaffToken(staffToken)
    const tokenProblem = staffTokenProblem(tokenValue)
    setError('')
    if (tokenProblem) {
      setLoaded(false)
      setError(tokenProblem)
      return
    }
    try {
      const response = await fetch('/api/vouchers/claims', {
        headers: staffAuthHeaders(tokenValue),
      })
      const payload = (await response.json()) as { ok?: boolean; claims?: VoucherClaim[]; error?: string }
      if (response.status === 401) {
        setLoaded(false)
        setError(copy.tokenNeeded)
        return
      }
      if (!response.ok || !payload.ok || !payload.claims) {
        setError(payload.error || copy.loadError)
        return
      }
      if (tokenValue) sessionStorage.setItem(TOKEN_KEY, tokenValue)
      setToken(tokenValue)
      setDraftToken(tokenValue)
      setClaims(payload.claims)
      setLoaded(true)
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : ''
      setLoaded(false)
      setError(message.includes('ISO-8859-1') ? STAFF_TOKEN_LATIN_HINT : message || copy.loadError)
    }
  }

  const toggleRedeemed = async (claim: VoucherClaim) => {
    setPendingCode(claim.code)
    setError('')
    try {
      const response = await fetch(`/api/vouchers/claims/${encodeURIComponent(claim.code)}`, {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          ...staffAuthHeaders(token),
        },
        body: JSON.stringify({ redeemed: !claim.redeemed }),
      })
      const payload = (await response.json()) as { ok?: boolean; claim?: VoucherClaim; error?: string }
      if (!response.ok || !payload.ok || !payload.claim) {
        setError(payload.error || copy.loadError)
        return
      }
      setClaims((current) => current.map((item) => (item.code === payload.claim?.code ? payload.claim : item)))
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : ''
      setError(message.includes('ISO-8859-1') ? STAFF_TOKEN_LATIN_HINT : message || copy.loadError)
    } finally {
      setPendingCode('')
    }
  }

  useEffect(() => {
    void loadClaims(sessionStorage.getItem(TOKEN_KEY) ?? '')
    // Load once when the staff page opens. A missing token shows the gate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const downloadCsv = () => {
    const header = [
      copy.columns.code,
      copy.columns.organization,
      copy.columns.recipient,
      copy.columns.contact,
      copy.columns.amount,
      copy.columns.date,
      copy.columns.status,
    ]
    const lines = [
      header.map(csvCell).join(','),
      ...visible.map((claim) =>
        [
          claim.code,
          claim.organization,
          claim.recipientName,
          claim.contact,
          claim.amountLabel,
          claim.claimedAt ? formatWhen(claim.claimedAt) : '',
          claim.status === 'issued' ? copy.issued : claim.redeemed ? copy.used : copy.active,
        ]
          .map(csvCell)
          .join(','),
      ),
    ]
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'isa-voucher-claims.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="share-claims">
      <div className="share-claims-head">
        <div>
          <p className="section-kicker">{copy.kicker}</p>
          <h2>{copy.title}</h2>
        </div>
        <button className="btn btn-ghost" type="button" onClick={() => loadClaims(token || draftToken)}>
          {copy.refreshLabel}
        </button>
      </div>

      {!loaded ? (
        <form
          className="share-claims-gate"
          onSubmit={(event) => {
            event.preventDefault()
            void loadClaims(draftToken)
          }}
        >
          <label>
            {copy.tokenLabel}
            <input
              type="password"
              value={draftToken}
              onChange={(event) => setDraftToken(event.target.value)}
              autoComplete="off"
            />
          </label>
          <button className="btn btn-primary" type="submit">
            {copy.openLabel}
          </button>
        </form>
      ) : (
        <>
          <div className="share-claims-toolbar">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
            />
            <button className="btn btn-primary" type="button" onClick={downloadCsv}>
              {copy.exportLabel}
            </button>
          </div>
          {visible.length === 0 ? (
            <p className="share-empty">{copy.empty}</p>
          ) : (
            <div className="share-claims-table-wrap">
              <table className="share-claims-table">
                <thead>
                  <tr>
                    <th>{copy.columns.code}</th>
                    <th>{copy.columns.organization}</th>
                    <th>{copy.columns.recipient}</th>
                    <th>{copy.columns.contact}</th>
                    <th>{copy.columns.amount}</th>
                    <th>{copy.columns.date}</th>
                    <th>{copy.columns.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((claim) => (
                    <tr key={claim.code}>
                      <td>
                        <code>{claim.code}</code>
                      </td>
                      <td>{claim.organization}</td>
                      <td>{claim.recipientName}</td>
                      <td>{claim.contact}</td>
                      <td>{claim.amountLabel}</td>
                      <td>{claim.claimedAt ? formatWhen(claim.claimedAt) : '—'}</td>
                      <td>
                        {claim.status === 'issued' ? (
                          copy.issued
                        ) : (
                          <button
                            className={claim.redeemed ? 'is-used' : ''}
                            type="button"
                            disabled={pendingCode === claim.code}
                            onClick={() => toggleRedeemed(claim)}
                          >
                            {claim.redeemed ? copy.used : copy.active}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {error ? <p className="voucher-claim-error">{error}</p> : null}
    </section>
  )
}
