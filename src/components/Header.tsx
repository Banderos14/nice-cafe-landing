import { useEffect, useRef, useState } from 'react';
import { cafe, type Lang } from '../data/content';
import { useLang } from '../lib/i18n';
import { Logo } from './Logo';
import './Header.scss';

const SECTIONS = ['story', 'signatures', 'menu', 'visit'] as const;
/** Pixels the page has to move before the bar reacts, so a trembling finger does not flip it. */
const SLACK = 4;
/** Near the top of the page the bar always stays. */
const TOP = 80;
const LANGS: Lang[] = ['en', 'fr'];

/**
 * `onPhoto` turns the whole bar light while a hero story fills the screen;
 * `column` does it for the one quarter that a hovered hero photo has covered.
 */
export function Header({ onPhoto, column }: { onPhoto: boolean; column: number | null }) {
  const { t, lang, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    // Down: the bar leaves. Up, even a little: it drops back in.
    const onScroll = () => {
      // Safari reports values past both ends of the page while it bounces.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), end);
      setScrolled(y > 24);
      if (y <= TOP) setAway(false);
      else if (Math.abs(y - last) < SLACK) return;
      else setAway(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // While the sheet is open the page behind it can neither be focused nor scrolled.
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>('main, footer');
    behind.forEach((node) => node.setAttribute('inert', ''));
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.toggleAttribute('data-bean-hidden', true);
    const focusTimer = window.setTimeout(() => document.querySelector<HTMLElement>('#site-nav a')?.focus(), 50);

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      burger.current?.focus();
    };
    const desktop = matchMedia('(min-width: 768px)');
    const onDesktop = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);

    return () => {
      behind.forEach((node) => node.removeAttribute('inert'));
      document.documentElement.style.overflow = '';
      document.documentElement.removeAttribute('data-bean-hidden');
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [open]);

  const tone = open || scrolled ? ' header--solid' : onPhoto ? ' header--photo' : '';

  return (
    <header className={`header${tone}${away && !open ? ' header--away' : ''}`} data-column={tone ? undefined : column ?? undefined}>
      <a className="header__brand" href="#top" onClick={() => setOpen(false)}>
        <Logo />
        <span className="sr-only">{cafe.name}</span>
      </a>

      <p className="header__tagline">
        {t.tagline[0]}
        <br />
        {t.tagline[1]}
      </p>

      <nav id="site-nav" className={`header__nav${open ? ' header__nav--open' : ''}`}>
        {SECTIONS.map((id) => (
          <a key={id} href={`#${id}`} className="header__link" onClick={() => setOpen(false)}>
            {t.nav[id]}
          </a>
        ))}
      </nav>

      <div className="header__tools">
        <div className="header__lang" role="group" aria-label={t.language}>
          {LANGS.map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          ref={burger}
          type="button"
          className="header__burger"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? t.closeMenu : t.openMenu}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
