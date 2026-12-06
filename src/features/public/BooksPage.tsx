import { EssayDownloadButton } from '@/components/institutional/EssayDownload'
import { SectionHero } from '@/components/institutional/SectionHero'
import { siteIdentity } from '@/data/site-content'
import { usePublishedSection, useSectionCategories } from '@/hooks/useSiteContent'
import { mediaUrl } from '@/lib/supabase/cms'
import { cn } from '@/lib/utils'
import { BookOpen, Download, Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export function BooksPage() {
  const bookCategories = useSectionCategories('books')
  const managedBooks = usePublishedSection('books') ?? []
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const books = categoryId ? managedBooks.filter((book) => book.category_id === categoryId) : managedBooks
  return (
    <>
      <SectionHero
        title="My Books & Publications"
        subtitle="Knowledge is light — wisdom is for everyone"
        backgroundUrl="/assets/hero/section-mountain-sunrise.jpg"
        backgroundPosition="center 35%"
        size="compact"
      />

      <div className="w-full bg-ivory">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_minmax(260px,320px)] lg:gap-10">
            <article className="overflow-hidden rounded-2xl border-2 border-gold/45 bg-white shadow-[0_6px_24px_rgb(0_0_0/0.08)]">
              <div className="grid gap-6 p-6 sm:grid-cols-[minmax(140px,200px)_1fr] sm:gap-8 sm:p-8">
                <figure className="mx-auto w-full max-w-[200px] sm:mx-0">
                  <div className="overflow-hidden rounded-xl border-2 border-gold/40 shadow-md">
                    <img
                      src="/assets/hero/about-portrait-ceremonial.jpg"
                      alt=""
                      className="aspect-[3/4] w-full object-cover object-top"
                      width={780}
                      height={1024}
                    />
                  </div>
                </figure>
                <div className="min-w-0">
                  <h2 className="font-display text-[clamp(1.75rem,4vw,2.25rem)] font-semibold tracking-wide text-forest">
                    BECOMING
                  </h2>
                  <p className="font-serif-body mt-1.5 text-sm italic text-ink/85 sm:text-base">
                    From a Forgotten Childhood to a Lifetime in Pursuit of Light
                  </p>
                  <div
                    className="my-4 h-px w-full max-w-md bg-gradient-to-r from-gold/60 via-gold/30 to-transparent"
                    aria-hidden
                  />
                  <p className="text-sm leading-relaxed text-ink/90">
                    An autobiography in literary prose by {siteIdentity.displayName}. Copyright © 2026
                    — first edition, Philippines.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a
                      href="/assets/books/becoming.pdf"
                      download
                      className="btn-gloss-green inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                    >
                      <Download className="h-4 w-4 shrink-0" aria-hidden />
                      Download PDF (Free)
                    </a>
                    <Link
                      to="/books/intro"
                      className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-gold/50 bg-gradient-to-b from-[#faf6eb] to-cream px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-gold"
                    >
                      <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
                      Read Introduction
                    </Link>
                    <button
                      type="button"
                      disabled
                      title="Coming soon"
                      className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full border-2 border-gold/25 bg-ivory/50 px-5 py-2.5 text-sm font-medium text-ink/45"
                    >
                      <Play className="h-4 w-4 shrink-0" aria-hidden />
                      Watch Book Presentation
                    </button>
                  </div>
                </div>
              </div>
            </article>

            <aside className="rounded-2xl border-2 border-gold/45 bg-white p-5 shadow-[0_4px_18px_rgb(0_0_0/0.08)] sm:p-6">
              <h3 className="font-display border-b border-gold/35 pb-2 text-lg font-semibold text-forest">
                Categories
              </h3>
              <ul className="mt-3 space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => setCategoryId(null)}
                    className={cn(
                      'w-full rounded-md px-2 py-1.5 text-left text-sm',
                      categoryId === null ? 'bg-forest/10 font-semibold text-forest' : 'text-ink/85 hover:bg-cream',
                    )}
                  >
                    All books
                  </button>
                </li>
                {bookCategories.map((category) => (
                  <li key={category.id}>
                    <button
                      type="button"
                      onClick={() => setCategoryId(category.id)}
                      className={cn(
                        'w-full rounded-md px-2 py-1.5 text-left text-sm',
                        categoryId === category.id ? 'bg-forest/10 font-semibold text-forest' : 'text-ink/85 hover:bg-cream',
                      )}
                    >
                      {category.name}
                    </button>
                    {category.description ? (
                      <p className="px-2 pb-2 text-xs leading-relaxed text-ink/65">{category.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          <section className="mt-10">
            <h2 className="font-display border-b border-gold/35 pb-2 text-lg font-semibold text-forest">Books</h2>
            <ul className="mt-4 space-y-3">
              {books.length === 0 ? (
                <li className="rounded-xl border border-dashed border-gold/40 bg-white px-4 py-6 text-sm text-ink/65">
                  Books will appear here after a category and a book are added.
                </li>
              ) : (
                books.map((book) => {
                  const fileUrl = mediaUrl(book.file_path)
                  return (
                    <li key={book.id} className="rounded-xl border-2 border-gold/30 bg-white p-4 shadow-sm">
                      {book.content_categories?.name ? (
                        <p className="text-xs font-medium uppercase tracking-wide text-forest/60">
                          {book.content_categories.name}
                        </p>
                      ) : null}
                      <p className="font-display text-lg font-semibold text-forest">{book.title}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-forest/70">Preview</p>
                      <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-ink/85">{book.description}</p>
                      {fileUrl ? (
                        <EssayDownloadButton
                          url={fileUrl}
                          title={book.title}
                          entryId={book.id}
                          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline"
                        />
                      ) : null}
                    </li>
                  )
                })
              )}
            </ul>
          </section>

          <div className="btn-gloss-green mt-10 rounded-xl border border-gold/40 px-6 py-5 text-center shadow-md sm:py-6">
            <p className="text-sm font-semibold text-white">More writings &amp; e-books</p>
            <a
              href={siteIdentity.tmsiLibraryUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block font-display text-base font-medium text-gold-light underline-offset-2 hover:underline"
            >
              Visit the TMSI-LAPS Free Digital Library →
            </a>
          </div>
        </div>
      </div>
    </>
  )
}