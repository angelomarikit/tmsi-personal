import { usePaymentMethods } from '@/hooks/useSiteContent'
import { siteIdentity } from '@/data/site-content'

type QrDonationPanelProps = {
  compact?: boolean
}

export function QrDonationPanel({ compact }: QrDonationPanelProps) {
  const methods = usePaymentMethods()
  const shown = compact ? methods.slice(0, 1) : methods

  return (
    <div className="space-y-4">
      {shown.map((method) => (
        <div
          key={method.id}
          className={
            compact
              ? 'rounded-xl border border-gold/30 bg-white p-4 shadow-sm'
              : 'rounded-2xl border border-gold/35 bg-white p-8 shadow-md'
          }
        >
          <h3 className="font-display text-lg font-semibold text-forest">
            {compact ? 'Support the Mission' : method.label}
          </h3>
          <p className="mt-2 text-sm text-ink/85">
            {method.accountName}
            {method.accountDetail ? ` — ${method.accountDetail}` : ''}
          </p>
          {method.instructions ? <p className="mt-1 text-sm text-ink/75">{method.instructions}</p> : null}
          {method.qrUrl ? (
            <img
              src={method.qrUrl}
              alt={`${method.label} QR code`}
              className="mx-auto mt-4 max-h-48 w-auto rounded-lg border border-gold/20"
            />
          ) : null}
          <p className="mt-3 text-xs text-ink/70">
            Email receipt to{' '}
            <a href={`mailto:${siteIdentity.emailReceipts}`} className="text-forest underline">
              {siteIdentity.emailReceipts}
            </a>
          </p>
        </div>
      ))}
    </div>
  )
}
