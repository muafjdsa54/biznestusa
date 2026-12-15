'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu, X, Plus, Building2, Search, Briefcase, Users, MapPin, Grid, UserPlus, BookOpen } from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/business-directory/', label: 'Businesses', icon: Building2 },
  { href: '/professionals/', label: 'Professionals', icon: Users },
  { href: '/jobs/', label: 'Jobs', icon: Briefcase },
  { href: '/categories/', label: 'Categories', icon: Grid },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 bg-[#09090b] border-b border-zinc-800 shadow-lg">
      <div className="bg-emerald-700 text-center px-4 py-1.5">
        <Link href="/add-business/" className="text-[11px] sm:text-xs font-semibold text-white hover:text-amber-200">
          Free business submission is open — list your business at no cost
        </Link>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 sm:h-22">
          
          {/* Brand Logo */}
          <Link href="/" aria-label="BizNestUSA Home Page" className="flex items-center gap-2 group py-1 bg-white px-3 rounded-xl">
            <Image
              src="/logo.svg"
              alt="BizNestUSA - USA Directory"
              width={240}
              height={64}
              priority
              className="h-11 sm:h-14 md:h-15 w-auto object-contain transition-transform duration-150 group-hover:opacity-95"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isActive = link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors px-3 py-2 rounded-md ${
                    isActive
                      ? 'text-white bg-emerald-600 font-bold'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800/70'
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/business-directory/"
              className="p-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800/70 transition-colors"
              title="Search Directory"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard/"
              className="text-xs md:text-sm font-medium text-zinc-300 hover:text-white px-3.5 py-2 rounded-xl hover:bg-zinc-800/70 transition-colors"
            >
              Dashboard
            </Link>

            <Link
              href="/post-job/"
              className="text-xs md:text-sm font-medium text-zinc-300 hover:text-white px-3.5 py-2 rounded-xl hover:bg-zinc-800/70 transition-colors hidden xl:inline-block"
            >
              Post a Job
            </Link>

            <Link
              href="/add-professional/"
              className="text-xs md:text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800/70 px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5 text-slate-500" />
              <span>Create Profile</span>
            </Link>

            <Link
              href="/add-business/"
              className="text-xs md:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/25 transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>List Your Business — Free</span>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center lg:hidden">
            <button
              id="mobile-hamburger-btn"
              type="button"
              className="text-white p-2.5 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label={open ? 'Close navigation sidebar' : 'Open navigation sidebar'}
              aria-expanded={open}
              aria-controls="mobile-nav-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <nav
          id="mobile-nav-menu"
          className="lg:hidden bg-[#09090b] border-t border-zinc-800 px-4 py-4 flex flex-col gap-1 shadow-lg animate-in slide-in-from-top-1"
          aria-label="Mobile navigation"
        >
          {navLinks.map((link) => {
            const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`text-sm font-medium py-2.5 px-3 rounded-lg transition-colors flex items-center justify-between ${
                  isActive
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {link.icon && <link.icon className="w-4 h-4 text-slate-500" />}
                  <span>{link.label}</span>
                </div>
              </Link>
            )
          })}
          
          <div className="pt-3 mt-2 border-t border-zinc-800 flex flex-col gap-2">
            <Link
              href="/dashboard/"
              onClick={() => setOpen(false)}
              className="text-sm font-medium py-2.5 px-3 rounded-lg text-zinc-200 hover:bg-zinc-800 flex items-center gap-2.5"
            >
              <Building2 className="w-4 h-4 text-slate-500" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/post-job/"
              onClick={() => setOpen(false)}
              className="text-sm font-medium py-2.5 px-3 rounded-lg text-zinc-200 hover:bg-zinc-800 flex items-center gap-2.5"
            >
              <Briefcase className="w-4 h-4 text-slate-500" />
              <span>Post a Job</span>
            </Link>

            <Link
              href="/add-professional/"
              onClick={() => setOpen(false)}
              className="text-sm font-medium py-2.5 px-3 rounded-lg border border-zinc-700 text-zinc-100 hover:bg-zinc-800 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4 text-slate-500" />
              <span>Create Professional Profile</span>
            </Link>

            <Link
              href="/add-business/"
              onClick={() => setOpen(false)}
              className="mt-1 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold text-center shadow-xs flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>List Your Business — Free</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
