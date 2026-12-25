import { useState, type FormEvent } from 'react'
import { greetingConfig } from '../config/greetingConfig'
import {
  readStoredClaim,
  submitVoucherClaim,
  type VoucherClaim,
} from '../lib/voucherClaim'

interface VoucherClaimFormProps {
  organizationName: string
  amount: string
  preassignedCode: string
}

export function VoucherClaimForm({ organizationName, amount, preassignedCode }: VoucherClaimFormProps) {
  const copy = greetingConfig.voucher.claim
  const [claim, setClaim] = useState<VoucherClaim | null>(() => readStoredClaim())
  const [organization, setOrganization] = useState(organizationName)
  const [recipientName, setRecipientName] = useState('')
  const [contact, setContact] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    if (!claim) return
    try {
      await navigator.clipboard.writeText(claim.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const result = await submitVoucherClaim({
        organization,
        recipientName,
        contact,
        amount,
        note,
        preassignedCode: preassignedCode || undefined,
      })
      setClaim(result.claim)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.error)
    } finally {
      setPending(false)
    }
  }

  if (claim) {
    return (
      <div className="voucher-claim is-confirmed">
        <p className="voucher-claim-kicker">{copy.confirmed}</p>
        <p className="voucher-claim-code">{claim.code}</p>
        <button className="btn btn-primary" type="button" onClick={copyCode}>
          {copied ? copy.copied : copy.copyCode}
        </button>
        <p className="voucher-claim-note">{copy.codeHint}</p>
      </div>
    )
  }

  return (
    <form className="voucher-claim" onSubmit={onSubmit}>
      <p className="voucher-claim-kicker">{copy.title}</p>
      {preassignedCode ? <p className="voucher-claim-assigned">{preassignedCode}</p> : null}
      <label>
        {copy.organizationLabel}
        <input
          value={organization}
          onChange={(event) => setOrganization(event.target.value)}
          autoComplete="organization"
          required
          maxLength={120}
        />
      </label>
      <label>
        {copy.recipientLabel}
        <input
          value={recipientName}
          onChange={(event) => setRecipientName(event.target.value)}
          autoComplete="name"
          required
          maxLength={80}
        />
      </label>
      <label>
        {copy.contactLabel}
        <input
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          autoComplete="email"
          required
          maxLength={120}
        />
      </label>
      <label>
        {copy.noteLabel}
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={200}
        />
      </label>
      {error ? <p className="voucher-claim-error">{error}</p> : null}
      <button className="voucher-claim-submit" type="submit" disabled={pending}>
        {pending ? copy.submitting : copy.submitLabel}
      </button>
    </form>
  )
}
