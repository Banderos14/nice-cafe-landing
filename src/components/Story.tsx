import { useLang } from '../lib/i18n';
import { BeanSeat } from './BeanSeat';
import { Heading } from './Heading';
import { Photo, type PhotoName } from './Photo';
import './Story.scss';

// One day at the counter, told by the light.
const MOMENTS: PhotoName[] = ['sun-cup', 'counter-window', 'room-sun'];

export function Story() {
  const { t } = useLang();

  return (
    <section id="story" className="story section">
      <div className="intro">
        <figure className="story__arch intro__left over-bean">
          <Photo name="portafilter" alt={t.story.archAlt} frame={[[null, '15rem']]} aspect={3 / 4} />
        </figure>
        <div className="intro__text over-bean">
          <Heading lines={t.story.heading} />
          {t.story.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <BeanSeat className="intro__right" />
      </div>

      <div className="story__path">
      <ol className="story__day over-bean">
        {t.story.moments.map((moment, index) => (
          <li key={moment.time}>
            <p className="story__time">{moment.time}</p>
            <figure>
              <Photo name={MOMENTS[index]} alt={moment.alt} frame={[['(min-width: 48rem)', '22rem'], [null, '92vw']]} aspect={4 / 5} />
              <figcaption>
                <strong>{moment.title}</strong>
                <span>{moment.text}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
