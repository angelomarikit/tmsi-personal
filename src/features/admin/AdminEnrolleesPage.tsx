import { AdminHeading } from '@/features/admin/admin-ui'
import { membershipCategories } from '@/data/site-content'
import { getSupabaseClient } from '@/lib/supabase/client'
import { userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

type AppRow = {
  id: string
  reference_code: string | null
  full_name: string
  email: string
  category_code: string
  status: string
  fee_amount: number | null
  payment_reference: string | null
  submitted_at: string | null
}

const statusLabel: Record<string, string> = {
  submitted: 'Waiting for review',
  approved: 'Approved',
  rejected: 'Not approved',
}

export function AdminEnrolleesPage() {
  const [rows, setRows] = useState<AppRow[]>([])
  const [filter, setFilter] = useState<'all' | 'submitted' | 'approved' | 'rejected'>('submitted')

  async function load() {
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { data, error } = await supabase
      .from('tlps_membership_applications')
      .select('id, reference_code, full_name, email, category_code, status, fee_amount, payment_reference, submitted_at')
      .order('submitted_at', { ascending: false })
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    setRows((data as AppRow[]) ?? [])
  }

  useEffect(() => {
    void load()
  }, [])

  async function setStatus(id: string, status: 'approved' | 'rejected') {
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { error } = await supabase
      .from('tlps_membership_applications')
      .update({ status, reviewed_at: new Date().toISOString() })
      .eq('id', id)
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    toast.success(status === 'approved' ? 'Enrollee approved.' : 'Enrollee was not approved.')
    void load()
  }

  const visible = rows.filter((row) => filter === 'all' || row.status === filter)
  const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

  return (
    <div>
      <AdminHeading
        title="Enrollees"
        hint="Advocate membership is approved automatically because it is free. Memberships with a ₱2,500 fee stay under Waiting until you approve them."
      />
      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            ['submitted', 'Waiting'],
            ['approved', 'Approved'],
            ['rejected', 'Not approved'],
            ['all', 'All'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={
              filter === key
                ? 'rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-white'
                : 'rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs text-forest'
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border-2 border-gold/35 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gold/20 bg-cream/70">
            <tr>
              <th className="px-4 py-3 font-medium text-forest">Name</th>
              <th className="px-4 py-3 font-medium text-forest">Membership</th>
              <th className="px-4 py-3 font-medium text-forest">Fee</th>
              <th className="px-4 py-3 font-medium text-forest">Status</th>
              <th className="px-4 py-3 font-medium text-forest">Decision</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink/60">
                  No applications in this list.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id} className="border-b border-gold/10">
                  <td className="px-4 py-3">
                    <div className="font-medium">{row.full_name}</div>
                    <div className="text-xs text-ink/60">{row.email}</div>
                    <div className="text-xs text-ink/45">{row.reference_code}</div>
                  </td>
                  <td className="px-4 py-3">
                    {membershipCategories.find((c) => c.code === row.category_code)?.title ?? row.category_code}
                  </td>
                  <td className="px-4 py-3">
                    <div>{money.format(Number(row.fee_amount ?? 0))}</div>
                    {row.payment_reference ? (
                      <div className="text-xs text-ink/55">Ref {row.payment_reference}</div>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">{statusLabel[row.status] ?? row.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-forest px-3 py-1 text-xs text-white"
                        onClick={() => void setStatus(row.id, 'approved')}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="rounded-full border border-gold/40 px-3 py-1 text-xs"
                        onClick={() => void setStatus(row.id, 'rejected')}
                      >
                        Do not approve
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
