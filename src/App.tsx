import { lazy, memo, Suspense, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Story } from './components/Story';
import { Signatures } from './components/Signatures';
import { MenuBoard } from './components/MenuBoard';
import { Gallery } from './components/Gallery';
import { Visit } from './components/Visit';
import { Footer } from './components/Footer';
import { BeanBoundary } from './components/Bean/BeanBoundary';
import { useLang } from './lib/i18n';

// three.js is the heaviest part of the page, and the first screen does not show it.
const BeanCanvas = lazy(() => import('./components/Bean/BeanCanvas'));

/** True once the page has loaded and gone quiet, or as soon as the visitor starts to scroll. */
function useAfterFirstScreen() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer = 0;
    const start = () => setReady(true);
    const wait = () => {
      timer = window.setTimeout(start, 1500);
    };
    if (document.readyState === 'complete') wait();
    else window.addEventListener('load', wait, { once: true });
    window.addEventListener('scroll', start, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', wait);
      window.removeEventListener('scroll', start);
    };
  }, []);

  return ready;
}

// Hovering the hero updates App; everything below it takes no props and must not redraw.
const Bean = memo(function Bean() {
  const ready = useAfterFirstScreen();
  if (!ready) return null;

  return (
    <BeanBoundary>
      <Suspense fallback={null}>
        <BeanCanvas />
      </Suspense>
    </BeanBoundary>
  );
});

const Sections = memo(function Sections() {
  return (
    <>
      <Story />
      <Signatures />
      <MenuBoard />
      <Gallery />
      <Visit />
    </>
  );
});

export default function App() {
  const { t } = useLang();
  const [heroExpanded, setHeroExpanded] = useState(false);
  const [heroColumn, setHeroColumn] = useState<number | null>(null);

  // A link to #visit arrives before React has drawn the section, so scroll once it exists.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <Header onPhoto={heroExpanded} column={heroColumn} />
      <Bean />
      <main id="main">
        <Hero onExpandedChange={setHeroExpanded} onColumnChange={setHeroColumn} />
        <Sections />
      </main>
      <Footer />
    </>
  );
}
