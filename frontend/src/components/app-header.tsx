'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useSession } from '@/hooks/use-session';
import { visibleNav } from '@/lib/nav';

export function AppHeader() {
  const { user, lines, line, requestLineChange, logout, loggingOut } = useSession();
  const pathname = usePathname();
  const selectId = useId();
  const navId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Links the backend would refuse for this role or line type are not offered.
  const nav = visibleNav(user.role, line.type);

  // The Menu disclosure is presentation only: the same single nav stays
  // mounted, CSS alone decides when the links are visible, and Escape from
  // the open menu returns focus to the toggle. No route or session state
  // is touched here.
  const onNavKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      toggleRef.current?.focus();
    }
  };

  const onToggleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  };

  return (
    <header className="app-header no-print">
      <div className="app-header-inner">
        <Link href="/kasir" className="wordmark">
          Lia POS
        </Link>

        <div className="header-right">
          <div className="line-pick">
            <label className="field-label" htmlFor={selectId}>
              Unit usaha
            </label>
            {lines.length > 1 ? (
              <select
                id={selectId}
                className="select"
                value={line.id}
                onChange={(event) => requestLineChange(event.target.value)}
              >
                {lines.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="line-static" id={selectId}>
                {line.name}
              </span>
            )}
          </div>

          <span className="meta header-user">{user.name}</span>

          <button type="button" className="btn btn-secondary" onClick={logout} disabled={loggingOut}>
            {loggingOut ? 'Keluar…' : 'Keluar'}
          </button>

          <button
            type="button"
            className="btn app-menu-toggle"
            ref={toggleRef}
            aria-expanded={menuOpen}
            aria-controls={navId}
            onClick={() => setMenuOpen((open) => !open)}
            onKeyDown={onToggleKeyDown}
          >
            Menu
          </button>
        </div>
      </div>

      <nav
        className="app-nav"
        aria-label="Navigasi utama"
        id={navId}
        data-menu-open={menuOpen ? 'true' : 'false'}
        onKeyDown={onNavKeyDown}
      >
        <div className="app-nav-inner">
          {nav.map((item) => {
            const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                aria-current={current ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
