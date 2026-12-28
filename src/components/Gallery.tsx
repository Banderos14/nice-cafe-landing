import { useLang } from '../lib/i18n';
import { BeanSeat } from './BeanSeat';
import { Heading } from './Heading';
import { Photo, type PhotoName } from './Photo';
import './Gallery.scss';

// Width of each kind of tile (desktop, phone) and its proportions.
const TILES = {
  large: { frame: ['48vw', '94vw'], aspect: 1.1 },
  small: { frame: ['24vw', '46vw'], aspect: 1 },
  tall: { frame: ['24vw', '46vw'], aspect: 0.5 },
  wide: { frame: ['48vw', '94vw'], aspect: 2 },
};

// None of these appear anywhere else on the page.
const SHOTS: { name: PhotoName; size: keyof typeof TILES }[] = [
  { name: 'sunny-window', size: 'large' },
  { name: 'steam-shadow', size: 'small' },
  { name: 'ochre-room', size: 'tall' },
  { name: 'warm-corner', size: 'wide' },
  { name: 'terrace-evening', size: 'small' },
  { name: 'latte-hands', size: 'small' },
];

export function Gallery() {
  const { t } = useLang();

  return (
    <section className="gallery section">
      <div className="intro">
        <div className="intro__text over-bean">
          <Heading lines={t.gallery.heading} />
        </div>
      </div>
      <div className="gallery__path">
      <div className="gallery__grid">
        {/* One tile of the wall is the bean's own seat. */}
        <div className="gallery__seat">
          <BeanSeat className="over-bean-ring" />
          <p className="over-bean">
            {t.gallery.note[0]}
            <br />
            {t.gallery.note[1]}
          </p>
        </div>
        {SHOTS.map((shot, index) => (
          <figure key={shot.name} className={`gallery__${shot.size} over-bean`}>
            <Photo
              name={shot.name}
              alt={t.gallery.alts[index]}
              frame={[['(min-width: 48rem)', TILES[shot.size].frame[0]], [null, TILES[shot.size].frame[1]]]}
              aspect={TILES[shot.size].aspect}
            />
          </figure>
        ))}
      </div>
        {/* From its seat the bean slips under the photos and comes out below them. */}
        <span className="bean-way gallery__way" data-bean-slot aria-hidden="true" />
      </div>
    </section>
  );
}
