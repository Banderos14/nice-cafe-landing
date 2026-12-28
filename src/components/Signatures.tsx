import { useLang } from '../lib/i18n';
import { pickOnMenu } from '../lib/menuPick';
import { BeanSeat } from './BeanSeat';
import { Heading } from './Heading';
import { Photo } from './Photo';
import './Signatures.scss';

export function Signatures() {
  const { t, price } = useLang();

  return (
    <section id="signatures" className="signatures section">
      <div className="intro">
        <BeanSeat className="intro__left" />
        <div className="intro__text over-bean">
          <Heading lines={t.signatures.heading} />
          <p>{t.signatures.intro}</p>
        </div>
      </div>

      <div className="signatures__path">
        <span className="bean-way bean-way--right" data-bean-slot aria-hidden="true" />
      <ul className="signatures__row">
        {t.signatures.items.map((item) => (
          <li key={item.photo} className="over-bean">
            <figure>
              <Photo name={item.photo} frame={[['(min-width: 48rem)', '22rem'], [null, '86vw']]} aspect={4 / 5} />
              <figcaption>{item.kind}</figcaption>
            </figure>
            <div className="signatures__title">
              <h3>{item.name}</h3>
              <span>{price(item.price)}</span>
            </div>
            <p>{item.note}</p>
            <a href="#menu" className="button signatures__link" onClick={() => pickOnMenu(item.menu)}>
              {t.signatures.onMenu} →
            </a>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
