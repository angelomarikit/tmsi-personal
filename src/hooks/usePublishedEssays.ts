import type { EssaySeed } from '@/data/essays-seed'
import { fetchEntries, mediaUrl } from '@/lib/supabase/cms'
import { useEffect, useState } from 'react'

export function usePublishedEssays(): EssaySeed[] {
  const [essays, setEssays] = useState<EssaySeed[]>([])

  useEffect(() => {
    let cancelled = false
    void fetchEntries('essays').then((managed) => {
      if (cancelled) return
      setEssays(
        managed.map((row) => ({
          id: row.id,
          slug: row.slug || row.id,
          title: row.title,
          excerpt: row.description,
          publishedAt: row.created_at.slice(0, 10),
          category: row.content_categories?.name ?? 'General',
          featured: row.featured,
          fileUrl: mediaUrl(row.file_path) ?? undefined,
        })),
      )
    })
    return () => {
      cancelled = true
    }
  }, [])

  return essays
}