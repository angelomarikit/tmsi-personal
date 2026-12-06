import { AdminHeading, Field, PrimaryButton, inputClass } from '@/features/admin/admin-ui'
import { getSupabaseClient } from '@/lib/supabase/client'
import {
  fetchCategories,
  fetchEntries,
  mediaUrl,
  slugify,
  uploadSiteFile,
  type ContentCategory,
  type ContentEntry,
  type ContentSection,
} from '@/lib/supabase/cms'
import { userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

const copy: Record<ContentSection, { title: string; hint: string; page: string }> = {
  essays: {
    title: 'My essays',
    hint: 'The description is the short preview on the essay page. Attach a PDF so visitors can download the full essay.',
    page: 'My Essays',
  },
  books: {
    title: 'My books',
    hint: 'Create a category, then add a book with a title, description, and an optional PDF. Visitors see it on My Books.',
    page: 'My Books',
  },
  philosophy: {
    title: 'Luminarian Philosophy',
    hint: 'Create a category, then add a teaching with a title and description. Visitors see it on the philosophy page.',
    page: 'Luminarian Philosophy',
  },
}

type FormState = {
  id: string | null
  title: string
  description: string
  categoryId: string
  published: boolean
  featured: boolean
  file: File | null
}

const blank: FormState = {
  id: null,
  title: '',
  description: '',
  categoryId: '',
  published: true,
  featured: false,
  file: null,
}

export function AdminContentPage({ section }: { section: ContentSection }) {
  const text = copy[section]
  const [categories, setCategories] = useState<ContentCategory[]>([])
  const [entries, setEntries] = useState<ContentEntry[]>([])
  const [form, setForm] = useState<FormState>(blank)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    const [cats, rows] = await Promise.all([fetchCategories(section, true), fetchEntries(section, true)])
    setCategories(cats)
    setEntries(rows)
  }

  useEffect(() => {
    void load().catch((err) => toast.error(userFacingError(err)))
  }, [section])

  async function createCategory(e: FormEvent) {
    e.preventDefault()
    const supabase = getSupabaseClient()
    if (!supabase) {
      toast.error(userFacingError(new Error('Supabase is not configured')))
      return
    }
    if (!categoryName.trim()) {
      toast.error('Add a category name.')
      return
    }
    setBusy(true)
    try {
      const { error } = await supabase.from('content_categories').insert({
        section,
        name: categoryName.trim(),
        description: categoryDescription.trim(),
      })
      if (error) throw error
      toast.success(`Category added. It now appears on ${text.page}.`)
      setCategoryName('')
      setCategoryDescription('')
      await load()
    } catch (err) {
      toast.error(userFacingError(err))
    } finally {
      setBusy(false)
    }
  }

  async function removeCategory(id: string) {
    if (!window.confirm('Remove this category from the website?')) return
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { error } = await supabase.from('content_categories').delete().eq('id', id)
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    toast.success('Category removed.')
    if (form.categoryId === id) setForm({ ...form, categoryId: '' })
    await load().catch((err) => toast.error(userFacingError(err)))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const supabase = getSupabaseClient()
    if (!supabase) {
      toast.error(userFacingError(new Error('Supabase is not configured')))
      return
    }
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Please add a title and a description.')
      return
    }
    setBusy(true)
    try {
      const categoryId = form.categoryId || null
      if (!categoryId) {
        toast.error('Choose a category. Create one at the top if the list is empty.')
        setBusy(false)
        return
      }

      let filePath: string | undefined
      if (form.file) filePath = await uploadSiteFile(form.file, section)

      const payload = {
        section,
        category_id: categoryId,
        title: form.title.trim(),
        description: form.description.trim(),
        published: form.published,
        featured: section === 'essays' ? form.featured : false,
        ...(filePath ? { file_path: filePath } : {}),
        ...(form.id ? {} : { slug: slugify(form.title) }),
      }

      const { error } = form.id
        ? await supabase.from('content_entries').update(payload).eq('id', form.id)
        : await supabase.from('content_entries').insert(payload)
      if (error) throw error
      toast.success(form.id ? 'Changes saved.' : `Added. It will show on ${text.page}.`)
      setForm(blank)
      await load()
    } catch (err) {
      toast.error(userFacingError(err))
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this from the website?')) return
    const supabase = getSupabaseClient()
    if (!supabase) return
    const { error } = await supabase.from('content_entries').delete().eq('id', id)
    if (error) {
      toast.error(userFacingError(error))
      return
    }
    toast.success('Removed.')
    if (form.id === id) setForm(blank)
    await load().catch((err) => toast.error(userFacingError(err)))
  }

  return (
    <div>
      <AdminHeading title={text.title} hint={text.hint} />
      <form onSubmit={createCategory} className="mt-6 space-y-4 rounded-2xl border-2 border-gold/35 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-lg font-semibold text-forest">Create category</h2>
        <p className="text-sm text-ink/70">This category and its description show on {text.page}.</p>
        <Field label="Category name">
          <input className={inputClass} value={categoryName} onChange={(e) => setCategoryName(e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea
            className={`${inputClass} min-h-24`}
            value={categoryDescription}
            onChange={(e) => setCategoryDescription(e.target.value)}
          />
        </Field>
        <PrimaryButton disabled={busy}>{busy ? 'Saving…' : 'Add category'}</PrimaryButton>
      </form>
      {categories.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {categories.map((category) => (
            <li key={category.id} className="flex items-start justify-between gap-3 rounded-xl border border-gold/30 bg-white px-4 py-3">
              <div>
                <p className="font-semibold text-forest">{category.name}</p>
                {category.description ? <p className="mt-1 text-sm text-ink/75">{category.description}</p> : null}
              </div>
              <button type="button" className="rounded-full border border-gold/40 px-3 py-1 text-xs" onClick={() => void removeCategory(category.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border-2 border-gold/35 bg-white p-5 shadow-sm sm:p-6">
        <Field label="Category">
          <select
            className={inputClass}
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Title">
          <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Description">
          <textarea
            className={`${inputClass} min-h-28`}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <Field label="File" hint="Optional. JPG, PNG, or PDF, up to 8 MB.">
          <input
            className={`${inputClass} file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-3 file:py-1`}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => setForm({ ...form, file: e.target.files?.[0] ?? null })}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          Show on the website
        </label>
        {section === 'essays' ? (
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Feature this essay on the home page
          </label>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <PrimaryButton disabled={busy}>{busy ? 'Saving…' : form.id ? 'Save changes' : 'Add to the website'}</PrimaryButton>
          {form.id ? (
            <button type="button" className="rounded-full border border-gold/40 px-5 py-2.5 text-sm" onClick={() => setForm(blank)}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <ul className="mt-6 space-y-3">
        {entries.length === 0 ? (
          <li className="rounded-xl border border-dashed border-gold/40 bg-white px-4 py-6 text-sm text-ink/70">
            Nothing here yet. Add a title and a short description, then it will appear on {text.page}.
          </li>
        ) : (
          entries.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-gold/30 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-forest">{entry.title}</p>
                  <p className="text-xs text-ink/60">
                    {entry.content_categories?.name ?? 'No category'} · {entry.published ? 'Showing' : 'Hidden'} ·{' '}
                    {entry.download_count} downloads
                  </p>
                  <p className="mt-2 text-sm text-ink/80">{entry.description}</p>
                  {entry.file_path ? (
                    <a href={mediaUrl(entry.file_path) ?? '#'} className="mt-2 inline-block text-xs text-forest underline" target="_blank" rel="noreferrer">
                      View file
                    </a>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-gold/40 px-3 py-1 text-xs"
                    onClick={() =>
                      setForm({
                        id: entry.id,
                        title: entry.title,
                        description: entry.description,
                        categoryId: entry.category_id ?? '',
                        published: entry.published,
                        featured: entry.featured,
                        file: null,
                      })
                    }
                  >
                    Edit
                  </button>
                  <button type="button" className="rounded-full border border-gold/40 px-3 py-1 text-xs" onClick={() => void remove(entry.id)}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
