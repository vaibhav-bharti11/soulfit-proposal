'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from './CartProvider';

const NAV = [
  { href: '/shop', label: 'The range', n: '01' },
  { href: '/story', label: 'What Soulfit is', n: '02' },
  { href: '/journal', label: 'The journal', n: '03' },
  { href: '/contact', label: 'Contact', n: '04' }
];

export default function SiteHeader({ nav = [], logo = '/assets/soulfit-logo.png' }) {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [darkHead, setDarkHead] = useState(false);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDarkHead(Boolean(document.querySelector('.page-head')));
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('locked', open);
    const menu = menuRef.current;
    if (menu) menu.inert = !open;
    if (open && menu) {
      const first = menu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
    return () => document.body.classList.remove('locked');
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        if (toggleRef.current) toggleRef.current.focus({ preventScroll: true });
      }
      if (event.key === 'Tab' && open && menuRef.current) {
        const links = [...menuRef.current.querySelectorAll('a')];
        const first = links[0];
        const last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          toggleRef.current.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          toggleRef.current.focus();
        } else if (document.activeElement === toggleRef.current) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const headerClass = [
    'header',
    scrolled || !(darkHead || isHome) ? 'scrolled' : '',
    open ? 'menu-open' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={headerClass}>
        <Link href="/" className="logo" aria-label="Soulfit home">
          <img src={logo} alt="Soulfit — Health and wellness forum" />
        </Link>
        <div className="header-actions">
          <Link href="/shop" className="header-shop">SHOP THE RANGE</Link>
          <Link
            href="/cart"
            className="header-cell cart-cell"
            aria-label={count === 1 ? 'Cart, 1 item' : `Cart, ${count} items`}
          >
            CART<b aria-hidden="true">{String(count).padStart(2, '0')}</b>
          </Link>
          <span className="header-cell language">EN</span>
          <button
            id="menu-toggle"
            ref={toggleRef}
            className="header-cell"
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="burger"><i /><i /></span>
            <span id="menu-label">{open ? 'CLOSE' : 'MENU'}</span>
          </button>
        </div>
      </header>

      <nav id="navigation" ref={menuRef} className={`navigation${open ? ' open' : ''}`} aria-label="Main navigation">
        <div className="nav-main">
          {nav.map((item, index) => (
            <Link key={item.href + index} href={item.href}>
              <small>{String(index + 1).padStart(2, '0')}</small>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="nav-aside">
          <span className="micro">SOULFIT</span>
          <h3>Health and<br />wellness<br />forum.</h3>
          <span className="micro">MILLETS, EVERYDAY COOKING, AND ONE THOUGHTFUL HOME.</span>
          <Link className="arrow-button glass-btn ink" href="/shop"><span>SHOP THE RANGE</span><b>→</b></Link>
        </div>
      </nav>
    </>
  );
}
