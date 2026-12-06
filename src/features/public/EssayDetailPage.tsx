import { EssayDownloadButton, EssayPreview } from '@/components/institutional/EssayDownload'
import { SectionHero } from '@/components/institutional/SectionHero'
import { usePublishedEssays } from '@/hooks/usePublishedEssays'
import { Link, useParams } from 'react-router-dom'

export function EssayDetailPage() {
  const { slug } = useParams()
  const essays = usePublishedEssays()
  const essay = essays.find((e) => e.slug === slug)

  if (!essay) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p>Essay not found.</p>
        <Link to="/essays" className="mt-4 inline-block text-forest underline">
          Back to essays
        </Link>
      </div>
    )
  }

  return (
    <>
      <SectionHero title={essay.title} />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-sm text-ink/60">
          {essay.category} ·{' '}
          {new Date(essay.publishedAt).toLocaleDateString('en-PH', { dateStyle: 'long' })}
        </p>
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-forest/70">Preview</p>
        <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-ink/90">{essay.excerpt}</p>
        {essay.fileUrl ? (
          <>
            <EssayPreview url={essay.fileUrl} title={essay.title} />
            <EssayDownloadButton
              url={essay.fileUrl}
              title={essay.title}
              entryId={essay.id}
              className="btn-gloss-green mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            />
          </>
        ) : null}
        <Link to="/essays" className="mt-8 inline-block text-sm font-semibold text-forest underline">
          ← All essays
        </Link>
      </article>
    </>
  )
}