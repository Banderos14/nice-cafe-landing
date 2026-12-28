// All copy of the site in both languages, plus the facts about the café.

export type Lang = 'en' | 'fr';

export const cafe = {
  name: 'SAVVA',
  street: '105 Rue de France',
  city: '06000 Nice, France',
  timeZone: 'Europe/Paris',
  openDays: [1, 2, 3, 4, 5, 6], // Monday to Saturday (0 = Sunday)
  opensAt: 6,
  closesAt: 18,
  mapsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=SAVVA+Coffee+Shop%2C+105+Rue+de+France%2C+06000+Nice',
  embedUrl:
    'https://maps.google.com/maps?ll=43.6948412,7.2548478&t=k&z=18&output=embed',
};

export const heroPhotos = [
  { id: 'coffee', background: 'barista-steam', thumbnail: 'flat-white', position: 'center', focus: { x: 0.678, y: 0.44, zoom: 1.56, ratio: 1.25 } },
  { id: 'pastry', background: 'pastry-case', thumbnail: 'pistachio-croissant', position: 'center 60%', focus: { x: 0.54, y: 0.45, zoom: 1.18, ratio: 1.5 } },
  { id: 'matcha', background: 'matcha-duo', thumbnail: 'iced-matcha', position: 'center', focus: { x: 0.505, y: 0.58, zoom: 1.03, ratio: 0.97 } },
  { id: 'room', background: 'room-glass', thumbnail: 'room-white', position: 'center', focus: { x: 0.46, y: 0.6, zoom: 1.08, ratio: 1.42 } },
] as const;

const en = {
  title: 'SAVVA — coffee shop on Rue de France, Nice',
  description:
    'SAVVA coffee shop, 105 Rue de France, Nice. Espresso, matcha and pistachio croissants, one block from the Promenade des Anglais.',
  backToTop: 'Back to top',
  skip: 'Skip to content',
  nav: { story: 'The shop', signatures: 'Signatures', menu: 'Menu', visit: 'Visit' },
  openMenu: 'Open navigation',
  closeMenu: 'Close navigation',
  language: 'Language',
  directions: 'Get directions',
  seeMenu: 'See the menu',
  seat: 'Savva coffee shop · 105 Rue de France · Nice ·',
  footer: { find: 'Find us', hours: 'Opening hours', explore: 'Explore' },
  tagline: ['105 Rue de France', 'Nice, Côte d’Azur'],
  hero: {
    label: 'SAVVA: coffee, pastry, matcha and the room',
    headline: ['Strong coffee,', 'soft mornings'],
    scroll: 'Scroll down to the shop',
    close: 'Close',
    next: 'Next',
    columns: [
      { labelTop: 'The', labelBottom: 'Coffee', description: 'Pulled at the counter while you watch. Espresso short and dense, milk drinks with a fine foam.' },
      { labelTop: 'The', labelBottom: 'Pastry', description: 'Flaky croissants, and the pistachio one that reviewers keep coming back to.' },
      { labelTop: 'The', labelBottom: 'Matcha', description: 'Hot or over ice, with mango or strawberry when the afternoon gets warm.' },
      { labelTop: 'The', labelBottom: 'Room', description: 'Small, bright and warm. A few seats, walnut tables and a quick way to the sea.' },
    ],
  },
  story: {
    heading: ['Nothing big.', 'All done right.'],
    body: [
      'SAVVA is a neighbourhood coffee bar at 105 Rue de France. Every cup is prepared to order at the counter: espresso, milk coffee, matcha and fresh juice, with pastry from the case.',
      'Take a seat for a few minutes, or carry your cup down to the seafront.',
    ],
    archAlt: 'A barista tamping ground coffee',
    moments: [
      { time: '06:00', title: 'First cup', text: 'Doors open and the first espresso is pulled.', alt: 'A cup of coffee in low morning sun' },
      { time: '12:00', title: 'At the counter', text: 'A quick coffee and something from the case.', alt: 'A coffee counter in window light' },
      { time: '17:00', title: 'Last light', text: 'An unhurried last cup before we close at six.', alt: 'Two stools by a sunlit window' },
    ],
  },
  signatures: {
    heading: ['Three reasons', 'to cross the street'],
    intro: 'What regulars order without looking at the board.',
    onMenu: 'Find it on the menu',
    items: [
      {
        name: 'Flat white',
        note: 'Strong coffee under a thin, silky layer of milk. The regular’s morning.',
        price: 5.5,
        photo: 'sig-coffee' as const,
        kind: 'Coffee',
        menu: { tab: 'hot', name: 'Flat white' } as const,
      },
      {
        name: 'Iced latte',
        note: 'Cold milk, ice and a fresh shot poured over the top.',
        price: 7,
        photo: 'sig-iced' as const,
        kind: 'Iced',
        menu: { tab: 'iced', name: 'Iced latte' } as const,
      },
      {
        name: 'Orange juice',
        note: 'Pressed when you order it. Sweet, bright and cold.',
        price: 5.5,
        photo: 'sig-juice' as const,
        kind: 'Fresh',
        menu: { tab: 'juice', name: 'Orange' } as const,
      },
    ],
  },
  menu: {
    heading: ['Order like', 'a regular'],
    intro: 'The same list that hangs behind the counter.',
    hint: 'Point at a drink to see it.',
    tablist: 'Drink type',
    medium: 'Medium',
    large: 'Large',
    extras: 'Extra +1.00: milk, plant milk or syrup.',
    tabs: { hot: 'Hot drinks', iced: 'Iced coffee', juice: 'Fresh juice' },
  },
  gallery: {
    heading: ['Light, walnut', 'and steam'],
    note: ['Sit a minute.', 'The sea can wait.'],
    alts: [
      'A café table and plants by a sunny window',
      'Steam over a cup striped with shadow',
      'A wooden café room with dried flowers overhead',
      'A warm corner with chairs and hanging plants',
      'A café terrace under a lantern in the evening',
      'Latte art held in two hands',
    ],
  },
  visit: {
    heading: ['One block', 'from the blue'],
    today: 'Today',
    copy: 'Copy address',
    copied: 'Address copied',
    openMaps: 'Open in Google Maps',
    near: 'A block from the Promenade des Anglais.',
    week: 'Monday to Saturday',
    sunday: 'Sunday',
    closed: 'Closed',
    hours: '06:00 – 18:00',
    openNow: 'Open now, until 18:00',
    closedNow: 'Closed right now',
    mapTitle: 'Map showing SAVVA Coffee Shop',
    standing: 'It is a small place: a few seats, quick takeaway.',
  },
};

export type Copy = typeof en;

const fr: Copy = {
  title: 'SAVVA — coffee shop rue de France, Nice',
  description:
    'SAVVA coffee shop, 105 rue de France à Nice. Expresso, matcha et croissants à la pistache, à une rue de la Promenade des Anglais.',
  backToTop: 'Haut de page',
  skip: 'Aller au contenu',
  nav: { story: 'Le lieu', signatures: 'Signatures', menu: 'La carte', visit: 'Venir' },
  openMenu: 'Ouvrir la navigation',
  closeMenu: 'Fermer la navigation',
  language: 'Langue',
  directions: 'Itinéraire',
  seeMenu: 'Voir la carte',
  seat: 'Savva coffee shop · 105 rue de France · Nice ·',
  footer: { find: 'Nous trouver', hours: 'Horaires', explore: 'Explorer' },
  tagline: ['105 rue de France', 'Nice, Côte d’Azur'],
  hero: {
    label: 'SAVVA : café, pâtisserie, matcha et la salle',
    headline: ['Café serré,', 'matins doux'],
    scroll: 'Descendre vers le lieu',
    close: 'Fermer',
    next: 'Suivant',
    columns: [
      { labelTop: 'Le', labelBottom: 'Café', description: 'Tiré au comptoir sous vos yeux. Un expresso court et dense, des laits à la mousse fine.' },
      { labelTop: 'Les', labelBottom: 'Douceurs', description: 'Des croissants feuilletés, dont celui à la pistache qui revient dans les avis.' },
      { labelTop: 'Le', labelBottom: 'Matcha', description: 'Chaud ou glacé, avec mangue ou fraise quand l’après-midi se réchauffe.' },
      { labelTop: 'La', labelBottom: 'Salle', description: 'Petite, claire et chaude. Quelques places, des tables en noyer et la mer tout près.' },
    ],
  },
  story: {
    heading: ['Rien de grand.', 'Tout bien fait.'],
    body: [
      'SAVVA est un café de quartier au 105 rue de France. Chaque tasse est préparée à la commande au comptoir : expresso, café au lait, matcha et jus frais, avec les douceurs de la vitrine.',
      'Asseyez-vous quelques minutes, ou emportez votre tasse jusqu’au bord de mer.',
    ],
    archAlt: 'Un barista tasse le café moulu',
    moments: [
      { time: '06:00', title: 'Première tasse', text: 'La porte s’ouvre, le premier expresso coule.', alt: 'Une tasse de café au soleil du matin' },
      { time: '12:00', title: 'Au comptoir', text: 'Un café rapide et une douceur de la vitrine.', alt: 'Un comptoir à café dans la lumière d’une fenêtre' },
      { time: '17:00', title: 'Dernière lumière', text: 'Un dernier café tranquille avant 18 h.', alt: 'Deux tabourets près d’une fenêtre ensoleillée' },
    ],
  },
  signatures: {
    heading: ['Trois raisons', 'de traverser'],
    intro: 'Ce que les habitués commandent sans regarder la carte.',
    onMenu: 'Voir sur la carte',
    items: [
      {
        name: 'Flat white',
        note: 'Un café corsé sous une fine couche de lait soyeux. Le matin des habitués.',
        price: 5.5,
        photo: 'sig-coffee' as const,
        kind: 'Café',
        menu: { tab: 'hot', name: 'Flat white' } as const,
      },
      {
        name: 'Latte glacé',
        note: 'Lait froid, glaçons et un expresso versé par-dessus.',
        price: 7,
        photo: 'sig-iced' as const,
        kind: 'Glacé',
        menu: { tab: 'iced', name: 'Iced latte' } as const,
      },
      {
        name: 'Jus d’orange',
        note: 'Pressé à la commande. Doux, vif et bien frais.',
        price: 5.5,
        photo: 'sig-juice' as const,
        kind: 'Frais',
        menu: { tab: 'juice', name: 'Orange' } as const,
      },
    ],
  },
  menu: {
    heading: ['Commandez', 'en habitué'],
    intro: 'La même carte que derrière le comptoir.',
    hint: 'Survolez une boisson pour la voir.',
    tablist: 'Type de boisson',
    medium: 'Moyen',
    large: 'Grand',
    extras: 'Supplément +1,00 : lait, lait végétal ou sirop.',
    tabs: { hot: 'Chauds', iced: 'Glacés', juice: 'Fruits pressés' },
  },
  gallery: {
    heading: ['Lumière, noyer', 'et vapeur'],
    note: ['Posez-vous.', 'La mer attendra.'],
    alts: [
      'Une table et des plantes près d’une fenêtre ensoleillée',
      'La vapeur d’une tasse rayée d’ombres',
      'Une salle en bois avec des fleurs séchées au plafond',
      'Un coin chaleureux avec chaises et plantes suspendues',
      'Une terrasse de café sous une lanterne le soir',
      'Latte art tenu à deux mains',
    ],
  },
  visit: {
    heading: ['À une rue', 'du grand bleu'],
    today: 'Aujourd’hui',
    copy: 'Copier l’adresse',
    copied: 'Adresse copiée',
    openMaps: 'Ouvrir dans Google Maps',
    near: 'À une rue de la Promenade des Anglais.',
    week: 'Du lundi au samedi',
    sunday: 'Dimanche',
    closed: 'Fermé',
    hours: '06:00 – 18:00',
    openNow: 'Ouvert, jusqu’à 18:00',
    closedNow: 'Fermé pour le moment',
    mapTitle: 'Plan montrant SAVVA Coffee Shop',
    standing: 'Le lieu est petit : quelques places, service à emporter rapide.',
  },
};

export const copy: Record<Lang, Copy> = { en, fr };
