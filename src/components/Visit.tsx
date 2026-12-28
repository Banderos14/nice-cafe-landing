import { useEffect, useState } from 'react';
import { cafe } from '../data/content';
import { useLang } from '../lib/i18n';
import { Heading } from './Heading';
import './Visit.scss';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Day and opening status in the café's own time zone, whatever the visitor's clock says. */
function readClock() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: cafe.timeZone,
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const day = WEEKDAYS.indexOf(value('weekday'));
  const hour = Number(value('hour'));
  return { day, open: cafe.openDays.includes(day) && hour >= cafe.opensAt && hour < cafe.closesAt };
}

export function Visit() {
  const { t, lang } = useLang();
  const [clock, setClock] = useState(readClock);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(readClock()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyAddress = async () => {
    const text = `${cafe.street}, ${cafe.city}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older and embedded browsers refuse the clipboard API; copy through a hidden field.
      const focused = document.activeElement as HTMLElement | null;
      const field = document.body.appendChild(document.createElement('textarea'));
      field.style.cssText = 'position: fixed; top: 0; opacity: 0';
      field.readOnly = true;
      field.value = text;
      field.select();
      const done = document.execCommand('copy');
      field.remove();
      focused?.focus({ preventScroll: true });
      if (!done) return;
    }
    setCopied(true);
  };

  const hours = [
    { label: t.visit.week, value: t.visit.hours, today: clock.day !== 0 },
    { label: t.visit.sunday, value: t.visit.closed, today: clock.day === 0 },
  ];

  return (
    <section id="visit" className="visit section">
      <div className="visit__card">
        <div className="visit__info over-bean">
          <Heading lines={t.visit.heading} />
          <p className="visit__near">
            {t.visit.near} {t.visit.standing}
          </p>

          <p className="visit__status" data-open={clock.open}>
            {clock.open ? t.visit.openNow : t.visit.closedNow}
          </p>
          <dl>
            {hours.map((row) => (
              <div key={row.label} data-today={row.today}>
                <dt>
                  {row.label}
                  {row.today && <small>{t.visit.today}</small>}
                </dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="visit__actions">
            <a className="button button--solid" href={cafe.mapsUrl} target="_blank" rel="noreferrer">
              {t.directions}
            </a>
            <button type="button" className="button" onClick={copyAddress}>
              {copied ? t.visit.copied : t.visit.copy}
            </button>
            <span role="status" className="sr-only">
              {copied ? t.visit.copied : ''}
            </span>
          </div>
        </div>

        {/* The bean's way down, between the hours and the map. */}
        <span className="visit__lane" data-bean-slot aria-hidden="true" />

        {/* A postcard of the block, seen from above. */}
        <figure className="visit__postcard over-bean">
          <div className="visit__map">
            <iframe
              src={`${cafe.embedUrl}&hl=${lang}`}
              title={t.visit.mapTitle}
              tabIndex={-1}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <span className="visit__dot" aria-hidden="true" />
            {/* For the mouse only: the link in the caption does the same for everyone else. */}
            <a className="visit__cover" href={cafe.mapsUrl} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" />
          </div>
          <figcaption>
            <address>
              {cafe.street}, {cafe.city}
            </address>
            <a href={cafe.mapsUrl} target="_blank" rel="noreferrer">
              {t.visit.openMaps}
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
