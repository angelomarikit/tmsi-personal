import { QrDonationPanel } from '@/components/institutional/QrDonationPanel'
import { SectionHero } from '@/components/institutional/SectionHero'
import { siteIdentity, supportTiles } from '@/data/site-content'

export function SupportPage() {
  return (
    <>
      <SectionHero
        title="Support My Mission"
        subtitle="A voluntary contribution for writings, teachings, publications, and humanitarian programs"
      />
      <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8 sm:py-16">
        <p className="mx-auto max-w-3xl text-center text-base leading-relaxed text-ink/90">
          Your support helps share the Luminarian Philosophy, advance Transcendentalism-PH, produce
          books and learning materials, expand TMSI-LAPS and TLPS programs, and continue community and
          humanitarian initiatives.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {supportTiles.map((t) => (
            <div
              key={t}
              className="flex min-h-20 items-center justify-center rounded-2xl border border-gold/25 bg-white px-5 py-5 text-center text-sm font-medium leading-snug text-forest shadow-sm"
            >
              {t}
            </div>
          ))}
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="rounded-2xl border border-gold/25 bg-cream/40 p-8">
            <h2 className="font-display text-lg font-semibold text-forest">How to give</h2>
            <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-ink/90">
              <li>Scan the Metrobank QR or use InstaPay / QR Ph.</li>
              <li>Keep your reference number and screenshot.</li>
              <li>Email proof to {siteIdentity.emailReceipts} for acknowledgment.</li>
            </ol>
            <p className="mt-4 font-serif-body text-sm italic text-ink/80">
              Thank you for being part of the Mission of Light.
            </p>
          </div>
          <QrDonationPanel />
        </div>
      </div>
    </>
  )
}