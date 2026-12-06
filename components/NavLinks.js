'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Resorts' },
  { href: '/search', label: 'Search' },
];

export default function NavLinks() {
  const path = usePathname();
  const isCurrent = (href) => (href === '/' ? path === '/' || path.startsWith('/resorts') : path.startsWith(href));
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={isCurrent(l.href) ? 'page' : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
