import { useEffect, useState } from 'react';
import { menu, type MenuTab } from '../data/menu';
import { useLang } from '../lib/i18n';
import { onMenuPick } from '../lib/menuPick';
import { BeanSeat } from './BeanSeat';
import { Heading } from './Heading';
import { Photo } from './Photo';
import './MenuBoard.scss';

const TABS = Object.keys(menu) as MenuTab[];

export function MenuBoard() {
  const { t, lang, price } = useLang();
  const [tab, setTab] = useState<MenuTab>('hot');
  const [picked, setPicked] = useState(0);
  const current = menu[tab][picked] ?? menu[tab][0];
  const hasMedium = menu[tab].some((item) => item.m !== undefined);

  // A signature card above can point the board at its drink.
  useEffect(
    () =>
      onMenuPick((pick) => {
        setTab(pick.tab);
        setPicked(Math.max(menu[pick.tab].findIndex((item) => item.name.en === pick.name), 0));
      }),
    [],
  );

  return (
    <section id="menu" className="board section">
      <div className="intro">
        <div className="intro__text over-bean">
          <Heading lines={t.menu.heading} />
          <p>
            {t.menu.intro} <span className="board__hint">{t.menu.hint}</span>
          </p>
        </div>
        <BeanSeat className="intro__right" />
      </div>

      {/* A wooden frame around a paper card, like the board behind a counter. */}
      <div className="board__path">
        {/* The bean drifts past in the margin beside the board. */}
        <span className="bean-way bean-way--left" data-bean-slot aria-hidden="true" />
      <div className="board__frame over-bean">
        <div className="board__paper">
          <div className="board__tabs" role="group" aria-label={t.menu.tablist}>
            {TABS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={tab === key}
                onClick={() => {
                  setTab(key);
                  setPicked(0);
                }}
              >
                {t.menu.tabs[key]}
              </button>
            ))}
          </div>

          <div className="board__body">
            <div className="board__photo" aria-hidden="true">
              {menu[tab].map(({ photo: name, focus }) => (
                <Photo
                  key={name}
                  name={name}
                  frame={[[null, '25rem']]}
                  aspect={5 / 8}
                  style={{ objectPosition: focus }}
                  className={current.photo === name ? 'is-current' : ''}
                />
              ))}
              <p key={current.name.en}>{current.name[lang]}</p>
            </div>

            <div className="board__list">
              <p className="board__columns" aria-hidden="true">
                <span>{hasMedium && t.menu.medium}</span>
                <span>{t.menu.large}</span>
              </p>
              <ul key={tab}>
                {menu[tab].map((item, index) => (
                  <li key={item.name.en} style={{ animationDelay: `${index * 25}ms` }}>
                    <button
                      type="button"
                      aria-current={current === item}
                      // Movement, not entry: scrolling the list under a still mouse must not change the pick.
                      onPointerMove={(event) => event.pointerType === 'mouse' && setPicked(index)}
                      onFocus={() => setPicked(index)}
                      onClick={() => setPicked(index)}
                    >
                      <span className="board__name">
                        {item.name[lang]}
                        <small>{item.note[lang]}</small>
                      </span>
                      <span className="board__leader" />
                      <span className="board__price">
                        {item.m !== undefined && (
                          <>
                            <span className="sr-only">{t.menu.medium}: </span>
                            {price(item.m)}
                          </>
                        )}
                      </span>
                      <span className="board__price">
                        {item.l !== undefined && (
                          <>
                            <span className="sr-only">{t.menu.large}: </span>
                            {price(item.l)}
                          </>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {tab !== 'juice' && <p className="board__extras">{t.menu.extras}</p>}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
