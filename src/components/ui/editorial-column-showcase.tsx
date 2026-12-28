import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Photo, photoSet, type PhotoName } from '@/components/Photo';
import { HERO_SIZES } from '@/data/heroSizes';
import { cn } from '@/lib/utils';


/**
 * Editorial column showcase (21st.dev), adapted for a café hero. Each column
 * shows its photo in an arch; hovering fills the column, a click fills the
 * screen. Every transition is opacity and transform only, so it stays smooth.
 */
export interface ShowcaseSection {
  id: string;
  labelTop: string;
  labelBottom: string;
  description: string;
  background: PhotoName;
  thumbnail: PhotoName;
  objectPosition?: string;
  /** Portrait crop of the background, for upright screens. */
  tall: PhotoName;
  /** Where the subject sits in the thumbnail (0–1), how close to show it, and height ÷ width. */
  focus: { x: number; y: number; zoom: number; ratio: number };
}

export interface EditorialColumnShowcaseProps {
  id?: string;
  label: string;
  headlineTop: string;
  headlineBottom: string;
  ctaLabel: string;
  ctaHref: string;
  scrollHintLabel: string;
  scrollHref: string;
  closeLabel: string;
  nextLabel: string;
  sections: ShowcaseSection[];
  onExpandedChange?: (expanded: boolean) => void;
  onColumnChange?: (column: number | null) => void;
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d="M2 8h11m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function EditorialColumnShowcase({
  id,
  label,
  headlineTop,
  headlineBottom,
  ctaLabel,
  ctaHref,
  scrollHintLabel,
  scrollHref,
  closeLabel,
  nextLabel,
  sections,
  onExpandedChange,
  onColumnChange,
}: EditorialColumnShowcaseProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [shownId, setShownId] = useState(sections[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const stage = useRef<HTMLElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<string | null>(null);

  // Column fills wait until the first screen is up.
  const [primed, setPrimed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setPrimed(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Full-screen photos are the heaviest files: each one loads when a visitor is about to open it.
  const [wanted, setWanted] = useState<string[]>([]);
  // Only a change from story to story cross-fades; a fresh one opens on its own photo.
  const [switching, setSwitching] = useState(false);
  const [loaded, setLoaded] = useState<string[]>([]);
  const add = (list: string[], sectionId: string) => (list.includes(sectionId) ? list : [...list, sectionId]);

  const count = sections.length;
  const expanded = activeId !== null;
  // The story keeps its content while it closes, so it can fade out instead of vanishing.
  const shownIndex = Math.max(sections.findIndex((section) => section.id === shownId), 0);
  const shown = sections[shownIndex];
  const next = sections[(shownIndex + 1) % count];
  const hovered = sections.findIndex((section) => section.id === hoveredId);

  useEffect(() => {
    onColumnChange?.(expanded || hovered < 0 ? null : hovered);
  }, [expanded, hovered, onColumnChange]);

  useEffect(() => {
    onExpandedChange?.(expanded);
    if (expanded) {
      closeButton.current?.focus({ preventScroll: true });
    } else if (opener.current) {
      const buttons = stage.current?.querySelectorAll<HTMLElement>(`[data-column="${opener.current}"]`);
      buttons?.forEach((button) => button.offsetParent && button.focus({ preventScroll: true }));
      opener.current = null;
    }
  }, [expanded, onExpandedChange]);

  const show = (sectionId: string, fromStory = true) => {
    setSwitching(fromStory);
    const after = sections[(sections.findIndex((section) => section.id === sectionId) + 1) % count];
    setWanted((list) => add(add(list, sectionId), after.id));
    setShownId(sectionId);
    setActiveId(sectionId);
  };

  const open = (sectionId: string) => {
    opener.current = sectionId;
    setHoveredId(null);
    show(sectionId, false);
  };

  const hover = (sectionId: string) => {
    setHoveredId(sectionId);
    setWanted((list) => add(list, sectionId));
  };

  const close = () => setActiveId(null);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') show(sections[(shownIndex + 1) % count].id);
      if (event.key === 'ArrowLeft') show(sections[(shownIndex + count - 1) % count].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, shownIndex, count, sections]);

  // A story left behind by scrolling closes itself, and its keys go with it.
  useEffect(() => {
    if (!expanded || !stage.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.35) return;
        opener.current = null;
        setActiveId(null);
      },
      { threshold: 0.35 },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [expanded]);

  // The cursor is moved through a ref, so following the mouse does not re-render.
  const moveCursor = (event: PointerEvent) => {
    const node = cursor.current;
    const box = stage.current?.getBoundingClientRect();
    if (!node || !box || event.pointerType !== 'mouse') return;
    node.style.opacity = '1';
    node.style.transform = `translate3d(${event.clientX - box.left}px, ${event.clientY - box.top}px, 0) translate(-50%, -50%)`;
  };

  const leave = () => {
    setHoveredId(null);
    if (cursor.current) cursor.current.style.opacity = '0';
  };

  const column = (index: number) => ({ '--index': index }) as CSSProperties;

  const focus = ({ focus: at }: ShowcaseSection) =>
    ({ '--fx': at.x, '--fy': at.y, '--zoom': at.zoom, '--ratio': at.ratio }) as CSSProperties;

  // The same headline is drawn twice: in ink on the wall, in cream inside a photo.
  const headline = (onPhoto: boolean) => {
    const Title = onPhoto ? 'div' : 'h1';
    return (
    <div className="hero-stage__head">
      <Title className="hero-stage__headline">
        <span className="hero-stage__line">
          <span className="hero-stage__rise hero-stage__strong">{headlineTop}</span>
        </span>
        <span className="hero-stage__line">
          <span className="hero-stage__rise hero-stage__soft">{headlineBottom}</span>
        </span>
      </Title>
      {onPhoto ? (
        <span className="button hero-stage__cta">{ctaLabel}</span>
      ) : (
        <a href={ctaHref} className="button hero-stage__cta">
          {ctaLabel}
        </a>
      )}
    </div>
    );
  };

  const title = (section: ShowcaseSection) => (
    <>
      <span className="hero-stage__soft">{section.labelTop}</span>
      <span className="hero-stage__strong">{section.labelBottom}</span>
    </>
  );

  return (
    <section
      ref={stage}
      id={id}
      aria-label={label}
      className="hero-stage relative h-svh min-h-[40rem] w-full overflow-hidden"
      onPointerMove={moveCursor}
      onPointerLeave={leave}
    >
      <div className={cn('hero-stage__idle', expanded && 'is-behind')}>
        {sections.slice(1).map((section, index) => (
          <div key={section.id} aria-hidden="true" className="hero-stage__rule" style={{ left: `${((index + 1) * 100) / count}%` }} />
        ))}
        {headline(false)}
        {sections.map((section, index) => (
          <div key={section.id} aria-hidden="true" className="hero-stage__title" style={column(index)}>
            {title(section)}
          </div>
        ))}
      </div>

      {/* Desktop: an arch per column, and the full column that fades in over it. */}
      {sections.map((section, index) => (
        <div
          key={section.id}
          aria-hidden="true"
          className={cn('hero-stage__window', hoveredId === section.id && 'is-open', expanded && 'is-behind')}
          style={column(index)}
        >
          <div className="hero-stage__arch">
            <Photo name={section.thumbnail} frame={HERO_SIZES} loading="eager" className="hero-stage__focus" style={focus(section)} />
          </div>
          <div className="hero-stage__fill">
            {primed && <Photo name={section.thumbnail} frame={[[null, `max(25vw, ${100 / section.focus.ratio}vh)`]]} />}
            <div className="hero-stage__window-scrim" />
            {/* Cream copies of the headline and title, placed exactly over the ink ones. */}
            <div className="hero-stage__copy">{headline(true)}</div>
            <div className="hero-stage__title">{title(section)}</div>
          </div>
        </div>
      ))}

      {!expanded && (
        <div className="absolute inset-0 z-[10] grid grid-cols-4 max-md:hidden">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              data-column={section.id}
              className="hero-stage__hit"
              aria-label={`${section.labelTop} ${section.labelBottom}`}
              onMouseEnter={() => hover(section.id)}
              // Focus that returns after a mouse click must not cover the column again.
              onFocus={(event) => event.currentTarget.matches(':focus-visible') && hover(section.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => open(section.id)}
            />
          ))}
        </div>
      )}
      {!expanded && (
        <a href={ctaHref} tabIndex={-1} aria-hidden="true" className="button hero-stage__cta hero-stage__cta--top">
          {ctaLabel}
        </a>
      )}

      {/* Phones: the same four stories as photo tiles. */}
      {!expanded && (
        <div className="hero-stage__tiles">
          {sections.map((section) => (
            <button key={section.id} type="button" data-column={section.id} className="hero-stage__tile" onClick={() => open(section.id)}>
              <Photo name={section.thumbnail} frame={HERO_SIZES} loading="eager" style={{ objectPosition: `${section.focus.x * 100}% ${section.focus.y * 100}%` }} />
              <span>{title(section)}</span>
            </button>
          ))}
        </div>
      )}

      {/* The opened story grows out of its column; stories cross-fade into each other. */}
      <div className={cn('hero-stage__story', expanded && 'is-open', switching && 'is-switching')} style={column(shownIndex)}>
        {sections
          .filter((section) => wanted.includes(section.id))
          .map((section) => (
            <picture key={section.id} className="contents">
              <source media="(max-aspect-ratio: 1/1)" sizes="max(100vw, 56vh)" srcSet={photoSet(section.tall)} />
              <Photo
                name={section.background}
                frame={[[null, 'max(100vw, 175vh)']]}
                loading="eager"
                className={cn('hero-stage__backdrop', shownId === section.id && loaded.includes(section.id) && 'is-current')}
                style={{ objectPosition: section.objectPosition }}
                onLoad={() => setLoaded((list) => add(list, section.id))}
              />
            </picture>
          ))}
        <div className="hero-stage__story-scrim" />
        <button type="button" aria-label={closeLabel} tabIndex={-1} className="hero-stage__hit absolute inset-0" onClick={close} />

        <button ref={closeButton} type="button" className="hero-stage__close" onClick={close}>
          {closeLabel} ✕
        </button>

        {/* The next story, in the round window of the original component. */}
        <button
          type="button"
          className="hero-stage__next"
          aria-label={`${nextLabel}: ${next.labelTop} ${next.labelBottom}`}
          onClick={() => show(next.id)}
        >
          <span className="hero-stage__next-photo">
            {sections.map((section) => (
              <Photo
                key={section.id}
                name={section.thumbnail}
                frame={HERO_SIZES}
                loading="eager"
                className={cn('hero-stage__focus', next.id === section.id && 'is-current')}
                style={focus(section)}
              />
            ))}
          </span>
          <span className="hero-stage__next-arrow">
            <Arrow className="size-5 rotate-45" />
          </span>
        </button>

        <div aria-live="polite" aria-atomic="true">
          <div key={shown.id} className="hero-stage__text">
            <h2 className="hero-stage__open-title">{title(shown)}</h2>
            <p>{shown.description}</p>
          </div>
        </div>

        <a href={scrollHref} className="hero-stage__scroll">
          {scrollHintLabel}
          <Arrow className="size-4 rotate-90" />
        </a>
      </div>

      <div ref={cursor} aria-hidden="true" className={cn('hero-stage__cursor', (hoveredId || expanded) && 'is-active')}>
        <svg viewBox="0 0 28 28" fill="currentColor">
          {[0, 60, 120].map((angle) => (
            <rect key={angle} x="12.1" y="2.5" width="3.8" height="23" rx="1" transform={`rotate(${angle} 14 14)`} />
          ))}
        </svg>
      </div>
    </section>
  );
}
