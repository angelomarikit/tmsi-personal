import { AdminHeading, Field, PrimaryButton, inputClass } from '@/features/admin/admin-ui'
import { getSupabaseClient } from '@/lib/supabase/client'
import { fetchPaymentMethods, mediaUrl, uploadSiteFile, type PaymentMethod } from '@/lib/supabase/cms'
import { userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

export function AdminSettingsPage() {
  const [rows, setRows] = useState<PaymentMethod[]>([])
  const [label, setLabel] = useState('Metrobank InstaPay / QR Ph')
  const [accountName, setAccountName] = useState('')
  const [accountDetail, setAccountDetail] = useState('')
  const [instructions, setInstructions] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)

  async function load() {
    setRows(await fetchPaymentMethods(true))
  }

  useEffect(() => {
    void load().catch((err) => toast.error(userFacingError(err)))
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const supabase = getSupabaseClient()
    if (!supabase) {
      toast.error(userFacingError(new Error('Supabase is not configured')))
      return
    }
    if (!label.trim() || !accountName.trim()) {
      toast.error('Add the payment name and the account name.')
      return
    }
    setBusy(true)
    try {
      const qrPath = file ? await uploadSiteFile(file, 'payments') : null
      const { error } = await supabase.from('payment_methods').insert({
        label: label.trim(),
        account_name: accountName.trim(),
        account_detail: accountDetail.trim(),
        instructions: instructions.trim(),
        qr_path: qrPath,
        active: true,
        sort_order: rows.length,
      })
      if (error) throw error
      toast.success('Payment method added. It now appears on the website.')
      setAccountName('')
      setAccountDetail('')
      setInstructions('')
      setFile(null)
      await load()
    } catch (err) {
      toast.error(userFacingError(err))
    } finally {
      setBusy(false)
    }
  }

  async function setActive(row: PaymentMethod, active: boolean) {
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { error } = await supabase.from('payment_methods').update({ active }).eq('id', row.id)
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    toast.success(active ? 'This payment method is showing on the website.' : 'Hidden from the website.')
    await load()
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this payment method?')) return
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { error } = await supabase.from('payment_methods').delete().eq('id', id)
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    toast.success('Payment method removed.')
    await load()
  }

  return (
    <div>
      <AdminHeading
        title="Settings"
        hint="Add the payment method visitors use to support the mission. The QR and account details replace what is on the website now."
      />
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border-2 border-gold/35 bg-white p-5 shadow-sm sm:p-6">
        <Field label="Payment name">
          <input className={inputClass} value={label} onChange={(e) => setLabel(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Account name">
            <input className={inputClass} value={accountName} onChange={(e) => setAccountName(e.target.value)} />
          </Field>
          <Field label="Account detail" hint="For example, the last digits of the account.">
            <input className={inputClass} value={accountDetail} onChange={(e) => setAccountDetail(e.target.value)} />
          </Field>
        </div>
        <Field label="Instructions">
          <textarea className={`${inputClass} min-h-24`} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </Field>
        <Field label="QR image" hint="JPG or PNG, up to 8 MB.">
          <input
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-3 file:py-1`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </Field>
        <PrimaryButton disabled={busy}>{busy ? 'Saving…' : 'Add payment method'}</PrimaryButton>
      </form>

      <ul className="mt-6 space-y-3">
        {rows.length === 0 ? (
          <li className="rounded-xl border border-dashed border-gold/40 bg-white px-4 py-6 text-sm text-ink/70">
            No payment method has been added yet. The website still shows the original Metrobank QR until you add one.
          </li>
        ) : (
          rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-gold/30 bg-white p-4 shadow-sm">
              {row.qr_path ? (
                <img src={mediaUrl(row.qr_path) ?? ''} alt="" className="h-20 w-20 rounded border border-gold/20 object-contain" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-forest">{row.label}</p>
                <p className="text-sm text-ink/80">
                  {row.account_name}
                  {row.account_detail ? ` — ${row.account_detail}` : ''}
                </p>
                <p className="text-xs text-ink/60">{row.active ? 'Showing on the website' : 'Hidden'}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="rounded-full border border-gold/40 px-3 py-1 text-xs" onClick={() => void setActive(row, !row.active)}>
                  {row.active ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="rounded-full border border-gold/40 px-3 py-1 text-xs" onClick={() => void remove(row.id)}>
                  Remove
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
