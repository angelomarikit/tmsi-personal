import type { ReactNode } from 'react'

export function AdminHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-forest sm:text-3xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/70">{hint}</p>
    </div>
  )
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: ReactNode
  hint?: string
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-forest">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink/60">{hint}</span> : null}
    </label>
  )
}

export const inputClass =
  'mt-1.5 w-full rounded-lg border border-gold/35 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-forest'

export function PrimaryButton({
  children,
  disabled,
  type = 'submit',
}: {
  children: ReactNode
  disabled?: boolean
  type?: 'submit' | 'button'
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className="btn-gloss-green rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
    >
      {children}
    </button>
  )
}
