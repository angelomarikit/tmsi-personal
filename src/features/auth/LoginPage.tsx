import { SectionHero } from '@/components/institutional/SectionHero'
import { useAuth } from '@/contexts/AuthContext'
import { SERVICE_UNAVAILABLE_MESSAGE, userFacingError } from '@/lib/user-facing-message'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

export function LoginPage() {
  const { signIn, configured, isStaff, roleReady, session } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const next = safeNext(params.get('next'))

  useEffect(() => {
    if (!session || !roleReady) return
    navigate(next ?? (isStaff ? '/admin' : '/dashboard'), { replace: true })
  }, [session, roleReady, isStaff, navigate, next])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!configured) {
      toast.error(SERVICE_UNAVAILABLE_MESSAGE)
      return
    }
    const data = new FormData(e.currentTarget)
    setBusy(true)
    try {
      const admin = await signIn(String(data.get('email')), String(data.get('password')))
      toast.success('Signed in')
      navigate(next ?? (admin ? '/admin' : '/dashboard'), { replace: true })
    } catch (err) {
      toast.error(userFacingError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <SectionHero title="TLPS Member Login" subtitle="Access your member portal" />
      <form
        onSubmit={onSubmit}
        className="mx-auto my-16 w-full max-w-xl rounded-2xl border border-gold/30 bg-white px-8 py-10 shadow-sm sm:px-10"
      >
        <Input label="Email" name="email" type="email" required />
        <Input label="Password" name="password" type="password" required className="mt-6" />
        <button
          type="submit"
          disabled={busy}
          className="btn-gloss-green mt-8 w-full rounded-full py-3.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          Sign in
        </button>
        <p className="mt-4 text-center text-sm">
          No account?{' '}
          <Link to="/register" className="text-forest underline">
            Register
          </Link>
        </p>
      </form>
    </>
  )
}

function safeNext(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null
  return value
}

function Input({
  label,
  name,
  type = 'text',
  required,
  className,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  className?: string
}) {
  return (
    <label className={`block text-sm ${className ?? ''}`}>
      <span className="text-xs font-medium text-forest">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-2 w-full rounded-lg border border-gold/30 px-4 py-3 text-base"
      />
    </label>
  )
}