'use client';

import { useState } from 'react';
import Link from 'next/link';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#contact', label: 'Contact' },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Hamburger button — visible only on mobile */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden w-8 h-8 flex items-center justify-center rounded-md hover:bg-zinc-100 transition-colors"
        aria-label="Toggle menu"
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18" /></svg>
        )}
      </button>

      {/* Mobile menu overlay */}
      {open && (
        <div className="fixed inset-0 top-14 z-40 bg-white/95 backdrop-blur-xl md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-6 py-6 space-y-1">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-3 rounded-xl text-[15px] font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-zinc-100 mt-4 space-y-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block w-full text-center px-4 py-3 rounded-xl text-[15px] font-medium text-zinc-600 hover:bg-zinc-50 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block w-full text-center px-4 py-3 rounded-xl text-[15px] font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
