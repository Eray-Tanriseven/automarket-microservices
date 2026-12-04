import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { tr } from '../content/tr.ts'
import { useAuth } from '../context/useAuth.ts'
import { useTheme } from '../context/useTheme.ts'

const links = [
  { to: '/', label: tr.nav.showroom, end: true },
  { to: '/cars/new', label: tr.nav.sell, end: false },
  { to: '/orders', label: tr.nav.orders, end: false },
]

export function Navbar() {
  const { session, signOut } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <NavLink to="/" className="mr-2 font-semibold tracking-wide" onClick={close}>
          AUTO<span className="text-accent">MARKET</span>
        </NavLink>
        <nav className="hidden items-center gap-1 md:flex" aria-label={tr.appName}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="btn-ghost" onClick={toggle} aria-pressed={dark} aria-label={tr.nav.theme}>
            {dark ? tr.nav.themeLight : tr.nav.themeDark}
          </button>
          {session ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="max-w-56 truncate text-sm text-muted" title={`${session.fullName} · ${session.email}`}>
                {session.fullName}
                <span className="text-ink"> · {session.email}</span>
              </span>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  signOut()
                  navigate('/')
                }}
              >
                {tr.nav.logout}
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <NavLink to="/login" className="btn-ghost">
                {tr.nav.login}
              </NavLink>
              <NavLink to="/register" className="btn-primary">
                {tr.nav.register}
              </NavLink>
            </div>
          )}
          <button
            type="button"
            className="btn-ghost md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {tr.nav.menu}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass} onClick={close}>
              {link.label}
            </NavLink>
          ))}
          {session ? (
            <>
              <p className="px-3 py-2 text-sm text-muted">
                {session.fullName} · {session.email}
              </p>
              <button
                type="button"
                className="btn-ghost justify-start"
                onClick={() => {
                  signOut()
                  close()
                  navigate('/')
                }}
              >
                {tr.nav.logout}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass} onClick={close}>
                {tr.nav.login}
              </NavLink>
              <NavLink to="/register" className={navClass} onClick={close}>
                {tr.nav.register}
              </NavLink>
            </>
          )}
        </nav>
      ) : null}
    </header>
  )
}

function navClass({ isActive }: { isActive: boolean }): string {
  return `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-bg text-ink' : 'text-muted hover:text-ink'}`
}
