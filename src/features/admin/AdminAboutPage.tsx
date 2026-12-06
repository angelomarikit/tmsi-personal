import { AdminHeading, Field, PrimaryButton, inputClass } from '@/features/admin/admin-ui'
import { aboutToSettings } from '@/hooks/useSiteContent'
import { fetchAboutSettings, saveAboutSettings, type AboutSettings } from '@/lib/supabase/cms'
import { userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

export function AdminAboutPage() {
  const [form, setForm] = useState<AboutSettings>(aboutToSettings)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    void fetchAboutSettings()
      .then((remote) => {
        if (remote) setForm(remote)
      })
      .catch((err) => toast.error(userFacingError(err)))
  }, [])

  function set<K extends keyof AboutSettings>(key: K, value: AboutSettings[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await saveAboutSettings({
        ...form,
        paragraphs: form.paragraphs.map((p) => p.trim()).filter(Boolean),
        roles: form.roles.map((r) => r.trim()).filter(Boolean),
      })
      toast.success('About me is updated on the website.')
    } catch (err) {
      toast.error(userFacingError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <AdminHeading
        title="About me"
        hint="These words appear on the About Me page. Separate each story paragraph and each role with a new line."
      />
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border-2 border-gold/35 bg-white p-5 shadow-sm sm:p-6">
        <Field label="Degrees">
          <input className={inputClass} value={form.degrees} onChange={(e) => set('degrees', e.target.value)} />
        </Field>
        <Field label="Short description">
          <input className={inputClass} value={form.descriptors} onChange={(e) => set('descriptors', e.target.value)} />
        </Field>
        <Field label="Life story">
          <textarea
            className={`${inputClass} min-h-40`}
            value={form.paragraphs.join('\n\n')}
            onChange={(e) => set('paragraphs', e.target.value.split(/\n\s*\n/))}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date of birth">
            <input className={inputClass} value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} />
          </Field>
          <Field label="Place of birth">
            <input className={inputClass} value={form.placeOfBirth} onChange={(e) => set('placeOfBirth', e.target.value)} />
          </Field>
        </div>
        <Field label="Residence">
          <input className={inputClass} value={form.residence} onChange={(e) => set('residence', e.target.value)} />
        </Field>
        <Field label="Roles" hint="One role on each line.">
          <textarea
            className={`${inputClass} min-h-32`}
            value={form.roles.join('\n')}
            onChange={(e) => set('roles', e.target.value.split('\n'))}
          />
        </Field>
        <PrimaryButton disabled={busy}>{busy ? 'Saving…' : 'Save about me'}</PrimaryButton>
      </form>
    </div>
  )
}
