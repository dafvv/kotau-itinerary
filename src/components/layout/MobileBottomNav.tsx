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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                isActive ? 'text-primary-700 font-semibold' : 'text-stone-500 font-medium'
              }`
            }
          >
            <Icon size={18} strokeWidth={1.75} />
            <span>{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
