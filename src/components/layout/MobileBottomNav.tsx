import { NavLink } from 'react-router-dom'
import { BookOpen, Map, Route, User, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'

export function MobileBottomNav() {
  const { isAuthenticated } = useAuth()

  const items = [
    { to: '/explore', label: 'Eksplorasi', icon: Map },
    { to: '/trips', label: 'Rencana', icon: Route },
    { to: '/feed', label: 'Komunitas', icon: Users },
    { to: '/guides', label: 'Panduan', icon: BookOpen },
    {
      to: isAuthenticated ? '/account' : '/auth',
      label: isAuthenticated ? 'Akun' : 'Masuk',
      icon: User,
    },
  ]

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-paper/96 backdrop-blur-md shadow-[0_-8px_28px_rgba(23,34,56,0.08),inset_0_1px_0_var(--color-hairline)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="h-16 grid grid-cols-5 px-1.5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center gap-0.5"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`px-3 py-1.5 rounded-[12px] transition-colors ${
                      isActive
                        ? 'bg-crest-sky/30 text-ink-900'
                        : 'bg-transparent text-ink-500'
                    }`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2.25 : 1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={`text-xs font-display round-display font-extrabold leading-tight transition-colors ${
                      isActive ? 'text-ink-900' : 'text-ink-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
