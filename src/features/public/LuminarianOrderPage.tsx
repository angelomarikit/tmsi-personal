import { EssayDownloadButton } from '@/components/institutional/EssayDownload'
import { SectionHero } from '@/components/institutional/SectionHero'
import { Users } from 'lucide-react'

const pillars = [
  { name: 'Light', text: 'Clarity of thought and an inward turn toward understanding.' },
  { name: 'Wisdom', text: 'Study, dialogue, and the freedom to question.' },
  { name: 'Silence', text: 'Quiet attention that steadies the day.' },
  { name: 'Compassion', text: 'Care for suffering that keeps the dignity of the person helped.' },
  { name: 'Harmony', text: 'A balanced life that does not hide harm.' },
  { name: 'Service', text: 'Practical responsibility, offered freely.' },
  { name: 'Oneness', text: 'A sense of connection that still honors each person’s choices.' },
]

const levels = [
  { name: 'Certified Luminar', text: 'Foundational study and a commitment to ethical practice.' },
  { name: 'Master Luminar', text: 'A demonstrated ability to teach, mentor, and serve with care.' },
  { name: 'Paramadhara', text: 'Entrusted guardianship of the spiritual tradition.' },
]

const pdfUrl = '/assets/books/luminarian-order.pdf'
const groupUrl = 'https://web.facebook.com/share/g/1JMbtS1ffE/'

export function LuminarianOrderPage() {
  return (
    <>
      <SectionHero
        title="Luminarian Order"
        subtitle="The Luminarian Order of Divine Light — philosophy, formation, and sacred ceremonials"
      />
      <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8 sm:py-16">
        <article className="rounded-2xl border border-gold/30 bg-white p-6 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest/60">
            Foundational Charter · First Edition, 2026
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold text-forest">
            The Luminarian Order of Divine Light
          </h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-ink/90">
            <p>
              Paramadhara Rishi Anandamitra (Br. Raul Cardona) founded this Order as a nonsectarian
              spiritual and philosophical fellowship. Its purpose is the growth of wisdom, moral
              discernment, and a living awareness of our relationship with existence. Members keep
              their own judgment. Joining does not ask anyone to abandon another faith, surrender
              property, or treat a teaching as beyond question.
            </p>
            <p>
              The charter sets the Order apart from the Academy’s educational work and from the
              fellowship of the philosophical society. Sanctum Luminarium is its sacred meeting
              place — a building, a modest room, or an online gathering — made sacred by the conduct
              inside it. The vision is a community where wisdom is sought without fear, compassion
              is practiced without discrimination, and spiritual life serves the flourishing of all
              beings. Study, meditation, ethical discipline, and voluntary service carry that
              mission into ordinary days.
            </p>
            <p>
              The manual brings together the Order’s identity, philosophical foundations,
              constitution, daily practice, ethical code, and ceremonials, including rites of
              illumination, admission, initiation, and benediction. It is a spiritual interpretation
              of existence, not a scientific claim and not a substitute for medical, psychological,
              or legal advice. Ceremonial participation is voluntary. Holding this book does not
              create a rank, an appointment, or a legal affiliation.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <EssayDownloadButton
              url={pdfUrl}
              title="The Luminarian Order of Divine Light"
              className="btn-gloss-green inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            />
            <a
              href={groupUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-forest px-6 py-3 text-sm font-semibold text-forest hover:bg-forest/5"
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden />
              Join our group
            </a>
          </div>
        </article>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-forest">Seven pillars</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => (
              <li key={pillar.name} className="rounded-2xl border border-gold/25 bg-white px-5 py-5 shadow-sm">
                <h3 className="font-display text-base font-semibold text-forest">{pillar.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">{pillar.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-forest">Three levels of formation</h2>
          <ol className="mt-5 grid gap-4 lg:grid-cols-3">
            {levels.map((level, index) => (
              <li key={level.name} className="rounded-2xl border border-gold/25 bg-cream/40 px-5 py-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-forest/60">Level {index + 1}</p>
                <h3 className="font-display mt-1 text-base font-semibold text-forest">{level.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">{level.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-ink/75">
            Advancement follows documented criteria and review. A title does not confer superiority,
            professional competence, or immunity from accountability.
          </p>
        </section>
      </div>
    </>
  )
}
