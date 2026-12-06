import { HomeSectionCard } from '@/components/institutional/HomeSectionCard'
import { QuickLinkTile } from '@/components/institutional/QuickLinkTile'
import { EssayDownloadButton } from '@/components/institutional/EssayDownload'
import { QrDonationPanel } from '@/components/institutional/QrDonationPanel'
import { siteIdentity } from '@/data/site-content'
import { usePublishedEssays } from '@/hooks/usePublishedEssays'
import {
  BookMarked,
  BookOpen,
  Flower2,
  Heart,
  Library,
  MessageCircle,
  PenLine,
  UserCircle,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const quickLinks = [
  { to: '/essays', label: 'Latest Essays &', sublabel: 'Messages', icon: PenLine },
  { to: '/books', label: 'BECOMING', sublabel: 'My Autobiography', icon: BookOpen, iconClassName: 'text-gold' },
  {
    to: siteIdentity.tmsiLibraryUrl,
    label: 'Luminarian',
    sublabel: 'Digital Library',
    icon: Library,
    external: true,
  },
  { to: '/membership/apply', label: 'Join TLPS', sublabel: 'Apply Online', icon: Users },
  { to: '/login', label: 'Member Login', sublabel: '(TLPS)', icon: UserCircle },
  { to: '/support', label: 'Support the', sublabel: 'Mission', icon: Heart },
  { to: '/contact', label: 'Contact', sublabel: 'Me', icon: MessageCircle },
] as const

export function HomePage() {
  const essays = usePublishedEssays()
  const featuredEssay = essays.find((e) => e.featured) ?? essays[0]

  return (
    <div className="w-full">
      <section className="w-full border-b-2 border-gold bg-ivory leading-none">
        <picture className="block w-full">
          <source
            type="image/jpeg"
            srcSet="/assets/hero/home-hero-band-1024.jpg 1024w, /assets/hero/home-hero-band-1536.jpg 1536w, /assets/hero/home-hero-band-1920.jpg 1920w"
            sizes="100vw"
          />
          <img
            src="/assets/hero/home-hero-band-1920.jpg"
            alt={`${siteIdentity.shortName} — ${siteIdentity.heroQuote}`}
            className="block aspect-[1024/341] h-auto w-full object-contain object-center"
            width={1920}
            height={640}
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className="sr-only">
          <p>{siteIdentity.heroQuote}</p>
          <p>{siteIdentity.heroQuoteSub}</p>
          <p>{siteIdentity.welcomeBody}</p>
        </div>
      </section>

      <section className="w-full border-b-2 border-gold/55 bg-gradient-to-b from-[#f0e6d0] via-[#ebe3cf] to-[#e3dac4] py-3 sm:py-3.5">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-2 px-2 sm:grid-cols-4 sm:gap-2.5 sm:px-3 lg:grid-cols-7 lg:gap-2 lg:px-4">
          {quickLinks.map((item) => (
            <QuickLinkTile key={item.to + item.label} {...item} />
          ))}
        </div>
      </section>

      <section className="w-full bg-ivory py-6 sm:py-8">
        <div className="grid w-full grid-cols-1 items-stretch gap-3 px-2 sm:grid-cols-3 sm:gap-4 sm:px-3 lg:gap-5 lg:px-4 xl:px-6">
          <HomeSectionCard title="Latest Essays & Reflections" icon={Flower2}>
            {featuredEssay ? (
              <p className="text-xs text-ink/65">
                Published:{' '}
                {new Date(featuredEssay.publishedAt).toLocaleDateString('en-PH', { dateStyle: 'long' })}
              </p>
            ) : (
              <p className="text-xs text-ink/65">New essays will appear here.</p>
            )}
            <img
              src="/assets/hero/essay-open-book.jpg"
              alt="An open book in warm light, with a quill and flowering plants"
              width={1024}
              height={341}
              className="mt-2 h-auto w-full rounded border border-gold/25 object-contain"
            />
            {featuredEssay ? (
              <>
                <h3 className="font-display mt-2 text-base font-semibold text-forest">{featuredEssay.title}</h3>
                <p className="mt-1 line-clamp-3 text-sm text-ink/85">{featuredEssay.excerpt}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <Link
                    to={`/essays/${featuredEssay.slug}`}
                    className="btn-gloss-green inline-flex w-fit rounded-sm px-4 py-2 text-xs font-semibold text-white"
                  >
                    Read preview &gt;
                  </Link>
                  {featuredEssay.fileUrl ? (
                    <EssayDownloadButton
                      url={featuredEssay.fileUrl}
                      title={featuredEssay.title}
                      entryId={featuredEssay.id}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-gold/40 px-4 py-2 text-xs font-semibold text-forest"
                    />
                  ) : null}
                </div>
              </>
            ) : (
              <div className="mt-3 flex flex-1 flex-col">
                <p className="text-sm leading-relaxed text-ink/80">
                  Short reflections on light, wisdom, and the awakening of consciousness.
                </p>
                <Link
                  to="/essays"
                  className="btn-gloss-green mt-4 inline-flex w-fit rounded-sm px-4 py-2 text-xs font-semibold text-white"
                >
                  My Essays &gt;
                </Link>
              </div>
            )}
          </HomeSectionCard>

          <HomeSectionCard title="Featured Book" icon={Flower2}>
            <img
              src="/assets/hero/becoming-forest.jpg"
              alt="A child walking a sunlit forest path toward the light"
              width={1024}
              height={341}
              className="h-auto w-full rounded border border-gold/25 object-contain"
            />
            <div className="mt-3 text-center sm:text-left">
              <p className="font-display text-2xl font-bold text-forest">BECOMING</p>
              <p className="mt-1 text-xs italic text-ink/80">
                From a Forgotten Childhood to a Lifetime in Pursuit of Light
              </p>
            </div>
            <a
              href="/assets/books/becoming.pdf"
              download
              className="btn-gloss-green mt-auto flex w-full items-center justify-center gap-2 rounded-sm py-2.5 text-sm font-semibold text-white"
            >
              <BookMarked className="h-4 w-4" aria-hidden />
              Download PDF (FREE)
            </a>
          </HomeSectionCard>

          <HomeSectionCard title="Support the Mission of Light" icon={Heart}>
            <p className="text-center text-sm font-medium text-forest">Help Keep Wisdom Free for Everyone</p>
            <div className="mt-3">
              <QrDonationPanel compact />
            </div>
          </HomeSectionCard>
        </div>
      </section>
    </div>
  )
}