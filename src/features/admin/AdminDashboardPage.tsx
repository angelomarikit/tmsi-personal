import { AdminHeading } from '@/features/admin/admin-ui'
import { getSupabaseClient } from '@/lib/supabase/client'
import { userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState } from 'react'

type Stats = {
  enrollees: number
  pending: number
  approved: number
  books: number
  downloads: number
  sales: number
}

const empty: Stats = { enrollees: 0, pending: 0, approved: 0, books: 0, downloads: 0, sales: 0 }

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>(empty)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      setNotice('Saving is unavailable right now. Please try again in a moment.')
      return
    }

    void (async () => {
      const [apps, books, downloads] = await Promise.all([
        supabase.from('tlps_membership_applications').select('status, fee_amount'),
        supabase.from('content_entries').select('id', { count: 'exact', head: true }).eq('section', 'books'),
        supabase.from('content_entries').select('download_count'),
      ])

      if (books.error || downloads.error) {
        setNotice(userFacingError(books.error ?? downloads.error))
      }

      const rows = (apps.data ?? []) as { status: string; fee_amount: number | null }[]
      const downloadRows = (downloads.data ?? []) as { download_count: number | null }[]
      setStats({
        enrollees: rows.length,
        pending: rows.filter((r) => r.status === 'submitted').length,
        approved: rows.filter((r) => r.status === 'approved').length,
        books: books.count ?? 0,
        downloads: downloadRows.reduce((sum, row) => sum + (row.download_count ?? 0), 0),
        sales: rows
          .filter((r) => r.status === 'approved')
          .reduce((sum, row) => sum + Number(row.fee_amount ?? 0), 0),
      })
    })()
  }, [])

  const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(stats.sales)

  return (
    <div>
      <AdminHeading
        title="Dashboard"
        hint="A quick look at people who applied, books on the site, downloads, and membership sales."
      />
      {notice ? (
        <p className="mt-4 rounded-lg border border-gold/40 bg-cream px-4 py-3 text-sm text-ink">{notice}</p>
      ) : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Enrollees" value={String(stats.enrollees)} />
        <Stat label="Waiting for review" value={String(stats.pending)} />
        <Stat label="Approved" value={String(stats.approved)} />
        <Stat label="Books" value={String(stats.books)} />
        <Stat label="Downloads" value={String(stats.downloads)} />
        <Stat label="Membership sales" value={money} />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-2 border-gold/35 bg-white p-5 shadow-sm">
      <p className="font-display text-2xl font-semibold text-forest">{value}</p>
      <p className="mt-1 text-sm text-ink/70">{label}</p>
    </div>
  )
}
