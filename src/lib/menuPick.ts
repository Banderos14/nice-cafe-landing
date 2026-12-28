import type { MenuTab } from '../data/menu';

export interface MenuPick {
  tab: MenuTab;
  /** English name of the drink. */
  name: string;
}

const EVENT = 'savva:menu-pick';

export function pickOnMenu(pick: MenuPick) {
  window.dispatchEvent(new CustomEvent<MenuPick>(EVENT, { detail: pick }));
}

export function onMenuPick(listener: (pick: MenuPick) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<MenuPick>).detail);
  window.addEventListener(EVENT, handle);
  return () => window.removeEventListener(EVENT, handle);
}
