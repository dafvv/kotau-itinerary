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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-card/95 backdrop-blur-md border-t border-ink-200/80 pb-[env(safe-area-inset-bottom)]"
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
                    className={`px-3 py-1 rounded-full transition-colors ${
                      isActive
                        ? 'bg-pastel-sky text-pastel-sky-ink'
                        : 'bg-transparent text-ink-500'
                    }`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2 : 1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={`text-[11px] font-ui-round leading-tight transition-colors ${
                      isActive ? 'text-ink-900 font-semibold' : 'text-ink-500 font-medium'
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
