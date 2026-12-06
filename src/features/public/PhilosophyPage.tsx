import { EssayDownloadButton, EssayPreview } from '@/components/institutional/EssayDownload'
import { SectionHero } from '@/components/institutional/SectionHero'
import { usePublishedSection, useSectionCategories } from '@/hooks/useSiteContent'
import { mediaUrl } from '@/lib/supabase/cms'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export function PhilosophyPage() {
  const categories = useSectionCategories('philosophy')
  const teachings = usePublishedSection('philosophy') ?? []
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const visible = categoryId ? teachings.filter((item) => item.category_id === categoryId) : teachings

  return (
    <>
      <SectionHero
        title="The Luminarian Philosophy"
        subtitle="A philosophy of light, consciousness, and the unity of all life"
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(220px,280px)_1fr]">
          <aside className="rounded-xl border border-gold/30 bg-forest text-white lg:sticky lg:top-4">
            <h2 className="border-b border-gold/30 px-4 py-3 font-display text-lg font-semibold text-gold">
              Categories
            </h2>
            <ul className="space-y-1 p-3 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setCategoryId(null)}
                  className={cn(
                    'w-full rounded-lg px-2 py-2 text-left',
                    categoryId === null ? 'bg-white/15 font-semibold text-gold-light' : 'hover:bg-white/10',
                  )}
                >
                  All teachings
                </button>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => setCategoryId(category.id)}
                    className={cn(
                      'w-full rounded-lg px-2 py-2 text-left',
                      categoryId === category.id ? 'bg-white/15 font-semibold text-gold-light' : 'hover:bg-white/10',
                    )}
                  >
                    {category.name}
                  </button>
                  {category.description ? (
                    <p className="px-2 pb-2 text-xs leading-relaxed text-white/75">{category.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </aside>

          <section>
            <h2 className="font-display border-b border-gold/35 pb-2 text-lg font-semibold text-forest">Teachings</h2>
            <ul className="mt-4 space-y-3">
              {visible.length === 0 ? (
                <li className="rounded-xl border border-dashed border-gold/40 bg-white px-4 py-6 text-sm text-ink/65">
                  Teachings will appear here after a category and a teaching are added.
                </li>
              ) : (
                visible.map((item) => {
                  const fileUrl = mediaUrl(item.file_path)
                  return (
                    <li key={item.id} className="rounded-xl border-2 border-gold/30 bg-white p-5 shadow-sm">
                      {item.content_categories?.name ? (
                        <p className="text-xs font-medium uppercase tracking-wide text-forest/60">
                          {item.content_categories.name}
                        </p>
                      ) : null}
                      <h3 className="font-display text-lg font-semibold text-forest">{item.title}</h3>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-forest/70">Preview</p>
                      <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-ink/85">
                        {item.description}
                      </p>
                      {fileUrl ? <EssayPreview url={fileUrl} title={item.title} /> : null}
                      {fileUrl ? (
                        <EssayDownloadButton
                          url={fileUrl}
                          title={item.title}
                          entryId={item.id}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline"
                        />
                      ) : null}
                    </li>
                  )
                })
              )}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
