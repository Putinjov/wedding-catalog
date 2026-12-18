'use client'

import { Menu, Search } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { siteConfig } from '@/config/site'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const navItems = [
  { href: '/buy', label: 'Buy' },
  { href: '/rent', label: 'Rent' },
  { href: '/book-a-fitting', label: 'Book a fitting' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function BoutiqueHeader() {
  const home = usePathname() === '/'
  const search = (
    <Button asChild size="icon" variant="ghost" className={home ? 'size-11' : undefined}>
      <Link aria-label="Search" href="/search">
        <Search className="size-5" aria-hidden />
      </Link>
    </Button>
  )
  return (
    <header
      className={
        home
          ? 'relative z-40 -mb-16 text-white'
          : 'sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85'
      }
    >
      <div
        className={
          home
            ? 'container grid h-16 grid-cols-[1fr_auto_1fr] items-center'
            : 'container flex h-16 items-center justify-between gap-4'
        }
      >
        <div className={home ? 'flex items-center' : 'flex items-center gap-2 lg:hidden'}>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                aria-label="Open menu"
                size="icon"
                variant="ghost"
                className={home ? 'size-11' : undefined}
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent className="boutique-menu w-[18rem] bg-background" side="left">
              <SheetHeader>
                <SheetTitle className="font-serif text-2xl tracking-[0.04em]">
                  {siteConfig.name}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="boutique-menu-links mt-8 flex flex-col gap-1"
              >
                {navItems.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      className="rounded-sm px-1 py-3 text-lg text-foreground outline-none transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          {home && search}
        </div>

        <Link
          className={
            home
              ? 'font-serif text-2xl tracking-widest sm:text-3xl'
              : 'font-serif text-2xl tracking-[0.18em] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
          }
          href="/"
        >
          {home ? (
            <span className="block text-center leading-none">
              CÁIT<span className="block font-sans text-[0.6rem] tracking-[0.36em]">BRIDAL</span>
            </span>
          ) : (
            siteConfig.name
          )}
        </Link>

        {!home && (
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => (
              <Link
                className="text-sm uppercase tracking-[0.16em] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {!home && search}
        {home && (
          <Link
            className="flex min-h-11 items-center justify-self-end text-xs underline underline-offset-8 sm:text-sm"
            href="/book-a-fitting"
          >
            Book a fitting
          </Link>
        )}
      </div>
    </header>
  )
}
