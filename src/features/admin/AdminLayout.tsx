import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Mail,
  ScrollText,
  Settings,
  Sun,
  UserRound,
  Users,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/about', label: 'About me', icon: UserRound },
  { to: '/admin/essays', label: 'My essays', icon: ScrollText },
  { to: '/admin/books', label: 'My books', icon: BookOpen },
  { to: '/admin/philosophy', label: 'Luminarian Philosophy', icon: Sun },
  { to: '/admin/enrollees', label: 'Enrollees', icon: Users },
  { to: '/admin/inquiries', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout() {
  const { signOut } = useAuth()

  return (
    <div className="flex min-h-dvh bg-ivory">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-gold/30 bg-emerald-institutional text-white md:flex">
        <div className="border-b border-gold/30 px-5 py-6">
          <p className="font-display text-xl text-gold-light">Website admin</p>
          <p className="mt-1 text-xs leading-relaxed text-white/70">Update what visitors see on the site.</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Admin">
          {items.map((item) => (
            <AdminLink key={item.to} {...item} />
          ))}
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-auto flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Log out
          </button>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-gold/30 bg-emerald-institutional text-white md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="font-display text-lg text-gold-light">Website admin</p>
            <button type="button" onClick={() => void signOut()} className="text-xs text-gold-light underline">
              Log out
            </button>
          </div>
          <nav className="flex gap-2 overflow-x-auto px-3 pb-3" aria-label="Admin">
            {items.map((item) => (
              <AdminLink key={item.to} {...item} compact />
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function AdminLink({
  to,
  label,
  icon: Icon,
  end,
  compact,
}: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end?: boolean
  compact?: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2 rounded-lg text-sm transition',
          compact ? 'shrink-0 px-3 py-2' : 'px-3 py-2.5',
          isActive ? 'bg-gold text-ink font-semibold' : 'text-white/85 hover:bg-white/10',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className={compact ? 'whitespace-nowrap' : undefined}>{label}</span>
    </NavLink>
  )
}
