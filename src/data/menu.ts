// Prices as on the board in the shop. `m` = medium, `l` = large (EUR).

import type { PhotoName } from '../components/Photo';

export type MenuTab = 'hot' | 'iced' | 'juice';

export interface MenuItem {
  name: { en: string; fr: string };
  note: { en: string; fr: string };
  m?: number;
  l?: number;
  photo: PhotoName;
  /** `object-position` for a photo whose drink sits off centre. */
  focus?: string;
}

const item = (
  en: string,
  fr: string,
  [noteEn, noteFr]: [string, string],
  photo: PhotoName,
  m?: number,
  l?: number,
): MenuItem => ({
  name: { en, fr },
  note: { en: noteEn, fr: noteFr },
  photo,
  m,
  l,
});

export const menu: Record<MenuTab, MenuItem[]> = {
  hot: [
    item('Espresso', 'Espresso', ['Short and dense', 'Court et dense'], 'espresso', 2.5),
    { ...item('Double espresso', 'Double espresso', ['Two shots in one cup', 'Deux doses dans la tasse'], 'drink-double', 5), focus: 'left center' },
    item('Americano', 'Americano', ['Espresso lengthened with hot water', 'Expresso allongé à l’eau chaude'], 'drink-americano', 3, 5.5),
    item('Noisette / macchiato', 'Noisette / macchiato', ['Espresso with a spot of milk', 'Expresso avec une touche de lait'], 'drink-macchiato', 3),
    item('Cappuccino', 'Cappuccino', ['Espresso, steamed milk, deep foam', 'Expresso, lait chaud, mousse épaisse'], 'cappuccino', 4.5, 6.5),
    item('Café crème', 'Café crème', ['Coffee softened with warm milk', 'Café adouci au lait chaud'], 'drink-creme', 4.5, 6.5),
    item('Flat white', 'Flat white', ['Strong coffee, thin silky foam', 'Café corsé, mousse fine'], 'drink-flat', 5.5, 7.5),
    item('Matcha latte', 'Matcha latte', ['Green tea powder and steamed milk', 'Thé vert en poudre et lait chaud'], 'drink-matcha', 5.5, 7.5),
    item('Chai latte', 'Chai latte', ['Spiced tea with milk', 'Thé aux épices et lait'], 'drink-chai', 5.5, 7.5),
    item('Hot chocolate', 'Chocolat chaud', ['Warm, milky and rich', 'Chaud, lacté et gourmand'], 'drink-chocolate', 5.5, 7.5),
    item('Ginseng coffee', 'Café ginseng', ['Coffee with a ginseng blend', 'Café au mélange ginseng'], 'drink-ginseng', 3.5, 5.5),
    item('Ginseng cappuccino', 'Cappuccino ginseng', ['The ginseng blend with milk foam', 'Ginseng et mousse de lait'], 'drink-ginseng-cappuccino', 5.5, 7.5),
    item('Mocha', 'Café moka', ['Espresso meets chocolate', 'L’expresso rencontre le chocolat'], 'drink-mocha', 5.5, 7.5),
    item('Tea', 'Thé', ['A pot, steeped at your table', 'Une théière, infusée à table'], 'teapot', undefined, 5),
  ],
  iced: [
    item('Iced americano', 'Iced americano', ['Espresso, cold water, ice', 'Expresso, eau fraîche, glaçons'], 'drink-iced-americano', undefined, 6),
    item('Iced latte', 'Iced latte', ['Espresso poured over cold milk', 'Expresso versé sur du lait froid'], 'drink-iced-latte', undefined, 7),
    item('Iced flat white', 'Iced flat white', ['A stronger iced milk coffee', 'Un café au lait glacé plus corsé'], 'drink-iced-flat', undefined, 8),
    item('Iced chai latte', 'Iced chai latte', ['Spiced tea and milk on ice', 'Thé épicé et lait sur glace'], 'drink-iced-chai', undefined, 8),
    item('Iced matcha latte', 'Iced matcha latte', ['Matcha and cold milk in layers', 'Matcha et lait froid en couches'], 'drink-iced-matcha', undefined, 8),
    item('Iced matcha mango', 'Iced matcha mangue', ['Mango under a layer of matcha', 'Mangue sous une couche de matcha'], 'drink-mango', undefined, 9),
    item('Iced matcha strawberry', 'Iced matcha fraise', ['Strawberry under a layer of matcha', 'Fraise sous une couche de matcha'], 'drink-strawberry', undefined, 9),
    item('Bumble coffee', 'Bumble coffee', ['Espresso over orange juice and ice', 'Expresso sur jus d’orange et glace'], 'drink-bumble', undefined, 10),
  ],
  juice: [
    item('Orange', 'Orange', ['Pressed to order, sweet and bright', 'Pressé à la minute, doux et vif'], 'orange-juice', 5.5, 7.5),
    item('Lemon', 'Citron', ['Sharp and cold', 'Acidulé et bien frais'], 'lemon-juice', 5.5, 7.5),
    item('Grapefruit', 'Pamplemousse', ['A clean, bitter edge', 'Une pointe d’amertume'], 'grapefruit-juice', 5.5, 7.5),
  ],
};
