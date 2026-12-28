import { EditorialColumnShowcase } from '@/components/ui/editorial-column-showcase';
import { heroPhotos } from '@/data/content';
import { useLang } from '@/lib/i18n';
import './Hero.scss';

interface HeroProps {
  onExpandedChange: (expanded: boolean) => void;
  onColumnChange: (column: number | null) => void;
}

export function Hero({ onExpandedChange, onColumnChange }: HeroProps) {
  const { t } = useLang();

  return (
    <EditorialColumnShowcase
      id="top"
      label={t.hero.label}
      headlineTop={t.hero.headline[0]}
      headlineBottom={t.hero.headline[1]}
      ctaLabel={t.seeMenu}
      ctaHref="#menu"
      scrollHintLabel={t.hero.scroll}
      scrollHref="#story"
      closeLabel={t.hero.close}
      nextLabel={t.hero.next}
      onExpandedChange={onExpandedChange}
      onColumnChange={onColumnChange}
      sections={heroPhotos.map((item, index) => ({
        ...t.hero.columns[index],
        id: item.id,
        background: item.background,
        thumbnail: item.thumbnail,
        objectPosition: item.position,
        tall: `${item.background}-tall` as const,
        focus: item.focus,
      }))}
    />
  );
}
