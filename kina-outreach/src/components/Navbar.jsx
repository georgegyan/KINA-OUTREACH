
import { useState } from 'react'
import { HeartHandshake, Menu, X, ArrowUpRight } from 'lucide-react'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Our Mission', href: '#mission' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <a href="#home" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-800 text-white">
            <HeartHandshake size={25} />
          </div>

          <div>
            <p className="text-lg font-extrabold tracking-tight text-green-950">
              KINA Outreach
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-700">
              Making a Difference
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition hover:text-green-800"
            >
              {link.label}
            </a>
          ))}

          <a
            href="#register"
            className="flex items-center gap-2 rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            Register Now
            <ArrowUpRight size={17} />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-green-950 hover:bg-green-50 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-green-100 bg-white px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-gray-700"
              >
                {link.label}
              </a>
            ))}

            <a
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-green-800 px-5 py-3 text-center text-sm font-semibold text-white"
            >
              Register Now
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
