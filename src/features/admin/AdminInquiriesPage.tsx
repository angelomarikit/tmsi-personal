import { AdminHeading } from '@/features/admin/admin-ui'
import { getSupabaseClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

type Inquiry = {
  id: string
  full_name: string
  email: string
  subject: string
  message: string
  created_at: string
  status: string
}

export function AdminInquiriesPage() {
  const [rows, setRows] = useState<Inquiry[]>([])

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    void supabase
      .from('contact_inquiries')
      .select('id, full_name, email, subject, message, created_at, status')
      .order('created_at', { ascending: false })
      .then(({ data }) => setRows((data as Inquiry[]) ?? []))
  }, [])

  return (
    <div>
      <AdminHeading title="Messages" hint="Notes sent from the contact form." />
      <ul className="mt-6 space-y-4">
        {rows.length === 0 ? (
          <li className="rounded-xl border border-dashed border-gold/40 bg-white px-4 py-6 text-sm text-ink/70">
            No messages yet.
          </li>
        ) : null}
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl border border-gold/20 bg-white p-4 text-sm shadow-sm">
            <p className="font-semibold text-forest">
              {r.full_name} — {r.subject}
            </p>
            <p className="text-xs text-ink/60">
              {r.email} · {new Date(r.created_at).toLocaleString()}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-ink/85">{r.message}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}