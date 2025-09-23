"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
// import { useTranslations } from 'next-intl';
import { LanguageSelector } from './LanguageSelector';

export function Navigation() {
  // const t = useTranslations('navigation');
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/resume', label: 'Resume' },
    { href: '/callMe', label: 'Call Me' },
  ];

  return (
    <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-secondary-200 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-secondary-900 font-canela">
            Portfolio
          </div>
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors hover:text-primary-600 ${
                    pathname === item.href || pathname.startsWith(item.href + '/')
                      ? 'text-primary-600'
                      : 'text-gray-700'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <LanguageSelector />
          </div>
        </div>
      </div>
    </nav>
  );
}
