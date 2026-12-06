import { getSupabaseClient } from '@/lib/supabase/client'

export type ContentSection = 'essays' | 'books' | 'philosophy'

export type ContentCategory = {
  id: string
  section: ContentSection
  name: string
  description: string
}

export type ContentEntry = {
  id: string
  section: ContentSection
  category_id: string | null
  title: string
  description: string
  slug: string | null
  file_path: string | null
  published: boolean
  featured: boolean
  download_count: number
  created_at: string
  content_categories: { name: string } | null
}

export type PaymentMethod = {
  id: string
  label: string
  account_name: string
  account_detail: string | null
  instructions: string | null
  qr_path: string | null
  active: boolean
  sort_order: number
}

export type AboutSettings = {
  degrees: string
  descriptors: string
  paragraphs: string[]
  dateOfBirth: string
  placeOfBirth: string
  residence: string
  roles: string[]
}

const entrySelect = 'id, section, category_id, title, description, slug, file_path, published, featured, download_count, created_at, content_categories(name)'

export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (path.startsWith('http') || path.startsWith('/')) return path
  const supabase = getSupabaseClient()
  if (!supabase) return null
  return supabase.storage.from('site-media').getPublicUrl(path).data.publicUrl
}

export function slugify(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${base || 'item'}-${Date.now().toString(36)}`
}

export async function fetchCategories(section: ContentSection, staff = false) {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('content_categories')
    .select('id, section, name, description')
    .eq('section', section)
    .order('name')
  if (error) {
    if (staff) throw error
    return []
  }
  return (data ?? []) as ContentCategory[]
}

export async function fetchEntries(section: ContentSection, staff = false) {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  let query = supabase.from('content_entries').select(entrySelect).eq('section', section).order('created_at', { ascending: false })
  if (!staff) query = query.eq('published', true)
  const { data, error } = await query
  if (error) {
    if (staff) throw error
    return []
  }
  return (data ?? []).map((row) => {
    const raw = row as ContentEntry & {
      content_categories: { name: string } | { name: string }[] | null
    }
    const category = Array.isArray(raw.content_categories)
      ? (raw.content_categories[0] ?? null)
      : raw.content_categories
    return { ...raw, content_categories: category }
  })
}

export async function fetchAboutSettings(): Promise<AboutSettings | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null
  const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'about').maybeSingle()
  if (error || !data?.value) return null
  return data.value as AboutSettings
}

export async function saveAboutSettings(value: AboutSettings) {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from('site_settings').upsert({ key: 'about', value, updated_at: new Date().toISOString() })
  if (error) throw error
}

export async function fetchPaymentMethods(staff = false) {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  let query = supabase.from('payment_methods').select('id, label, account_name, account_detail, instructions, qr_path, active, sort_order').order('sort_order')
  if (!staff) query = query.eq('active', true)
  const { data, error } = await query
  if (error) {
    if (staff) throw error
    return []
  }
  return (data ?? []) as PaymentMethod[]
}

export async function uploadSiteFile(file: File, folder: string) {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured')
  if (file.size > 8 * 1024 * 1024) throw new Error('file too large')
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  if (file.type && !allowed.includes(file.type)) throw new Error('file type')
  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('site-media').upload(path, file, {
    upsert: false,
    contentType: file.type || undefined,
  })
  if (error) throw error
  return path
}

export async function recordDownload(entryId: string) {
  const supabase = getSupabaseClient()
  if (!supabase) return
  await supabase.rpc('record_download', { p_entry_id: entryId })
}
