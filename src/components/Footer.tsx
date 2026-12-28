import { cafe } from '../data/content';
import { useLang } from '../lib/i18n';
import { Logo } from './Logo';
import './Footer.scss';

const LINKS = ['story', 'signatures', 'menu', 'visit'] as const;

export function Footer() {
  const { t } = useLang();

  return (
    <footer className="footer">
      {/* Where the bean ends its journey: small, and behind the footer. */}
      <span className="footer__sink" data-bean-slot aria-hidden="true" />

      <div className="footer__columns over-bean">
        <div>
          <h2>{t.footer.find}</h2>
          <p>{cafe.street}</p>
          <p>{cafe.city}</p>
        </div>
        <div>
          <h2>{t.footer.hours}</h2>
          <p>{t.visit.week}</p>
          <p>{t.visit.hours}</p>
        </div>
        <nav aria-label={t.footer.explore}>
          <h2>{t.footer.explore}</h2>
          {LINKS.map((id) => (
            <a key={id} href={`#${id}`}>
              {t.nav[id]}
            </a>
          ))}
        </nav>
      </div>

      <Logo className="footer__word over-bean" />

      <div className="footer__end over-bean">
        <a href="#top">{t.backToTop} ↑</a>
        <p lang="en">Design &amp; development — Anton Shyshenko</p>
      </div>
    </footer>
  );
}
