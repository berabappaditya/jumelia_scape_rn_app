import type { LocalizedText } from '../i18n';

/**
 * The compost guides.
 *
 * Six things a home gardener can make: three composts and three liquid feeds.
 * Compost belongs to no single plant, so it is not in plants.json.
 *
 * ## Rules for this file
 *
 *  - **Show it, then say it.** Every step carries a `scene`, and the words are a
 *    caption to it: one job per step. `tools/check-compost.mjs` fails a step
 *    whose caption runs long.
 *  - **Amounts are data, never prose.** An amount typed into a sentence cannot be
 *    scaled when the reader picks a bigger batch. Put it in `ingredients` and
 *    list the ingredient in the step's `uses`; the step shows the scaled figure.
 *  - **English only until a speaker has translated it.** Names are in all three
 *    languages; the prose falls back to English and the screen says so.
 *
 * ## Where the recipes come from
 *
 *  - Panchagavya: TNAU Agritech, "Panchakavya", at one tenth of the farm batch.
 *  - Jeevamrut: bioRe / FiBL leaflet 10, at one tenth of the 100 L batch.
 *  - Vermicompost: TNAU Agritech for worm quantity and pre-rotting; University
 *    of Georgia B1596-01 for bin care, harvest time and potting-mix rate.
 *  - Leaf compost: Rutgers FS074 and the RHS leafmould page for timing and use;
 *    Deccan Herald (2022) for the dung or sour-curd starter in a home bucket.
 *  - Kitchen compost: Organic Mandya and NIRDPR for ratio, turning and fixes.
 *  - Mustard cake: the same recipe as adenium's feedingSchedule in plants.json.
 *    Change both together.
 */

/* --------------------------------------------------------------- types ---- */

export type ItemName =
  | 'dryLeaf' | 'greenLeaf' | 'peel' | 'eggshell' | 'paper' | 'cocopeat' | 'soil' | 'compost'
  | 'dung' | 'urine' | 'ghee' | 'milk' | 'curd' | 'coconut' | 'jaggery' | 'banana' | 'besan'
  | 'khali' | 'water' | 'worm' | 'meat' | 'oil' | 'citrus' | 'plastic' | 'sickLeaf' | 'feed';

export type Material =
  | 'dry' | 'scraps' | 'bedding' | 'soil' | 'half' | 'compost' | 'slurry' | 'brew' | 'gold' | 'water';

export type Scene = {
  vessel: 'bin' | 'crate' | 'drum' | 'plant';
  /** Bottom to top. `h` is the share of the vessel this layer fills. */
  layers?: { m: Material; h: number }[];
  /** Items that drop in, in order. */
  falling?: ItemName[];
  tool?: 'stir' | 'can' | 'spray' | 'sieve' | 'strain' | 'squeeze' | 'fork';
  cover?: 'cloth' | 'lid';
  /** `wait` runs the sun and moon across, which is how a scene says "days pass". */
  sky?: 'sun' | 'shade' | 'wait';
  worms?: number;
  steam?: boolean;
  mood?: 'happy' | 'sleepy';
};

export type Unit = 'g' | 'ml' | 'count' | 'bucket' | 'handful';

export type Ingredient = {
  id: string;
  item: ItemName;
  name: LocalizedText;
  qty: number;
  unit: Unit;
  /** What to use when this one is hard to get. */
  swap?: LocalizedText;
};

export type CompostStep = {
  title: LocalizedText;
  body: LocalizedText;
  why?: LocalizedText;
  /** Day numbers, counted from the day you start. */
  days: { from: number; to?: number };
  uses?: string[];
  scene: Scene;
};

export type HaveKey = 'leaves' | 'scraps' | 'dung' | 'quick';

export type CompostGuide = {
  id: string;
  kind: 'compost' | 'liquid';
  name: { en: string; bn: string; hi: string };
  tagline: LocalizedText;
  intro: LocalizedText;
  /** Clears up a name the reader may know it by. */
  nameNote?: LocalizedText;
  accent: string;
  tint: string;
  /** Which answers to "what do you have?" lead here. */
  have: HaveKey[];
  readyDays: { min: number; max: number };
  effort: 'easy' | 'some' | 'daily';
  smell: 'none' | 'mild' | 'strong';
  cover: Scene;
  batches: { scale: number; makes: { qty: number; unit: 'ml' | 'bucket' } }[];
  ingredients: Ingredient[];
  steps: CompostStep[];
  ready: LocalizedText[];
  use: {
    /** Liquid feeds: this much feed in this much water. */
    dilute?: { feedMl: number; waterMl: number };
    /** Composts: parts of compost to parts of potting mix. */
    mix?: { compost: number; rest: number };
    scene: Scene;
    how: LocalizedText[];
    often: LocalizedText;
    keeps: LocalizedText;
  };
  problems: { sign: LocalizedText; fix: LocalizedText }[];
  keepOut?: { item: ItemName; name: LocalizedText }[];
  season: { summer: LocalizedText; monsoon: LocalizedText };
  /** Things that can hurt a person or a plant. */
  careful: LocalizedText[];
};

/* -------------------------------------------------------------- shared ---- */

const HANDS: LocalizedText = {
  en: 'Wear gloves for cow dung and urine, and wash your hands afterwards.',
};
const NOT_ON_SALAD: LocalizedText = {
  en: 'Pour it on the soil only for anything you eat raw, such as coriander or lettuce, and wash the harvest well.',
};

/* -------------------------------------------------------------- guides ---- */

export const compostGuides: CompostGuide[] = [
  {
    id: 'leaf',
    kind: 'compost',
    name: { en: 'Leaf compost', bn: 'পাতা পচা সার', hi: 'पत्तों की खाद' },
    tagline: { en: 'Fallen leaves into soft, dark soil food' },
    intro: { en: 'The easiest one to start with. Leaves do the work, and you only keep them damp.' },
    accent: '#A8662B',
    tint: '#F6EBDD',
    have: ['leaves'],
    readyDays: { min: 120, max: 180 },
    effort: 'easy',
    smell: 'none',
    cover: {
      vessel: 'crate',
      layers: [{ m: 'compost', h: 0.35 }, { m: 'half', h: 0.2 }, { m: 'dry', h: 0.25 }],
      falling: ['dryLeaf', 'dryLeaf', 'greenLeaf'],
    },
    batches: [
      { scale: 1, makes: { qty: 1, unit: 'bucket' } },
      { scale: 2, makes: { qty: 2, unit: 'bucket' } },
      { scale: 4, makes: { qty: 4, unit: 'bucket' } },
    ],
    ingredients: [
      { id: 'leaves', item: 'dryLeaf', name: { en: 'Dry leaves, crushed' }, qty: 3, unit: 'bucket' },
      {
        id: 'dung', item: 'dung', name: { en: 'Cow dung' }, qty: 500, unit: 'g',
        swap: { en: 'No cow dung? Use a cup of sour curd in water.' },
      },
      { id: 'soil', item: 'soil', name: { en: 'Garden soil or old compost' }, qty: 2, unit: 'handful' },
      { id: 'water', item: 'water', name: { en: 'Water' }, qty: 2000, unit: 'ml' },
    ],
    steps: [
      {
        title: { en: 'Crush the leaves' },
        body: { en: 'Pick out plastic and twigs. Crush the dry leaves by hand or under your feet.' },
        why: { en: 'Small pieces rot much faster. Whole thick leaves, such as mango, can take twice as long.' },
        days: { from: 1 },
        uses: ['leaves'],
        scene: { vessel: 'crate', layers: [{ m: 'dry', h: 0.15 }], falling: ['dryLeaf', 'dryLeaf', 'dryLeaf'], sky: 'sun' },
      },
      {
        title: { en: 'Wake them up' },
        body: { en: 'Stir the dung into the water. Fill the crate in layers: leaves, a splash of dung water, a little soil.' },
        why: { en: 'Dry leaves have almost no nitrogen. The dung brings nitrogen and the microbes that do the rotting.' },
        days: { from: 1 },
        uses: ['dung', 'water', 'soil'],
        scene: {
          vessel: 'crate',
          layers: [{ m: 'dry', h: 0.2 }, { m: 'soil', h: 0.05 }, { m: 'dry', h: 0.2 }, { m: 'soil', h: 0.05 }, { m: 'dry', h: 0.15 }],
          falling: ['dung', 'soil'], tool: 'can',
        },
      },
      {
        title: { en: 'Do the squeeze test' },
        body: { en: 'Squeeze a handful. It should feel like a wrung-out cloth, with just a drop or two of water.' },
        why: { en: 'Too dry and nothing rots. Too wet and it turns sour.' },
        days: { from: 1 },
        scene: { vessel: 'crate', layers: [{ m: 'dry', h: 0.45 }], tool: 'squeeze' },
      },
      {
        title: { en: 'Cover and leave it' },
        body: { en: 'Put a sack or cloth on top and keep the crate in the shade.' },
        why: { en: 'The cover holds the damp in and still lets air through.' },
        days: { from: 2, to: 30 },
        scene: { vessel: 'crate', layers: [{ m: 'dry', h: 0.6 }], cover: 'cloth', sky: 'wait', mood: 'sleepy' },
      },
      {
        title: { en: 'Turn it once a month' },
        body: { en: 'Tip it out, mix it and fill it back. Sprinkle water if it feels dry.' },
        why: { en: 'Turning lets fresh air in, and air is what keeps it from smelling.' },
        days: { from: 30, to: 120 },
        scene: { vessel: 'crate', layers: [{ m: 'compost', h: 0.15 }, { m: 'half', h: 0.35 }], tool: 'fork', steam: true },
      },
      {
        title: { en: 'Sieve and use' },
        body: { en: 'When it is dark and crumbly, sieve it. Put the big bits into your next batch.' },
        days: { from: 120, to: 180 },
        scene: { vessel: 'crate', layers: [{ m: 'compost', h: 0.4 }], tool: 'sieve', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'Dark brown and crumbly' },
      { en: 'Smells like a forest after rain' },
      { en: 'You can no longer see whole leaves' },
    ],
    use: {
      mix: { compost: 1, rest: 3 },
      scene: { vessel: 'plant', falling: ['compost', 'compost'], mood: 'happy' },
      how: [
        { en: 'Mix it into potting soil to keep it soft and hold water.' },
        { en: 'Half-rotted leaves are useful too. Spread them on top of the pot as mulch.' },
      ],
      often: { en: 'Each time you repot, or as a thin layer on top at any time.' },
      keeps: { en: 'Keeps for months in a covered bucket. Keep it slightly damp.' },
    },
    problems: [
      { sign: { en: 'Nothing is happening' }, fix: { en: 'It is too dry or the leaves are too big. Crush them, add dung water and mix.' } },
      { sign: { en: 'It smells sour' }, fix: { en: 'It is too wet. Mix in dry leaves and leave the cover off for a day.' } },
      { sign: { en: 'Ants have moved in' }, fix: { en: 'Ants like it dry. Water it and turn it.' } },
    ],
    keepOut: [
      { item: 'sickLeaf', name: { en: 'Diseased leaves' } },
      { item: 'plastic', name: { en: 'Plastic' } },
      { item: 'oil', name: { en: 'Oily roadside leaves' } },
    ],
    season: {
      summer: { en: 'It dries out quickly. Check the damp every week.' },
      monsoon: { en: 'Keep rain out with a sheet, but leave gaps for air.' },
    },
    careful: [{ en: 'Leaf compost improves soil but feeds plants only a little. Keep up your normal feeding.' }],
  },

  {
    id: 'kitchen',
    kind: 'compost',
    name: { en: 'Kitchen compost', bn: 'রান্নাঘরের কম্পোস্ট', hi: 'रसोई की खाद' },
    tagline: { en: 'Peels and tea leaves into plant food' },
    intro: { en: 'A lidded bin on the balcony turns daily peels into compost. The secret is dry leaves on top, every time.' },
    accent: '#3F6B3F',
    tint: '#E7EEE6',
    have: ['scraps', 'leaves'],
    readyDays: { min: 60, max: 90 },
    effort: 'daily',
    smell: 'mild',
    cover: {
      vessel: 'bin',
      layers: [{ m: 'dry', h: 0.15 }, { m: 'scraps', h: 0.2 }, { m: 'dry', h: 0.15 }, { m: 'scraps', h: 0.15 }],
      falling: ['peel', 'greenLeaf', 'eggshell'],
    },
    batches: [
      { scale: 1, makes: { qty: 0.5, unit: 'bucket' } },
      { scale: 2, makes: { qty: 1, unit: 'bucket' } },
    ],
    ingredients: [
      { id: 'scraps', item: 'peel', name: { en: 'Peels, tea leaves, eggshells' }, qty: 1, unit: 'bucket' },
      {
        id: 'dry', item: 'dryLeaf', name: { en: 'Dry leaves, crushed' }, qty: 2, unit: 'bucket',
        swap: { en: 'Cocopeat or torn plain newspaper also works.' },
      },
      {
        id: 'starter', item: 'compost', name: { en: 'Old compost' }, qty: 2, unit: 'handful',
        swap: { en: 'Sour curd or a little cow dung works too.' },
      },
    ],
    steps: [
      {
        title: { en: 'Give the bin air' },
        body: { en: 'Make 10 to 15 finger-wide holes in the sides and base. Stand it on bricks with a tray below.' },
        why: { en: 'Air keeps the good microbes alive. A bin with no holes will stink.' },
        days: { from: 1 },
        scene: { vessel: 'bin', layers: [], sky: 'shade', mood: 'happy' },
      },
      {
        title: { en: 'Make a dry bed' },
        body: { en: 'Put a hand-deep layer of dry leaves at the bottom, then the starter.' },
        why: { en: 'The dry bed soaks up the juice from the peels.' },
        days: { from: 1 },
        uses: ['starter'],
        scene: { vessel: 'bin', layers: [{ m: 'dry', h: 0.2 }], falling: ['dryLeaf', 'compost'] },
      },
      {
        title: { en: 'Add peels, then cover' },
        body: { en: 'Chop the peels small. For every cup of peels, add two cups of dry leaves on top.' },
        why: { en: 'Covered peels do not smell, and flies cannot lay eggs on them.' },
        days: { from: 1, to: 30 },
        uses: ['scraps', 'dry'],
        scene: {
          vessel: 'bin',
          layers: [{ m: 'dry', h: 0.15 }, { m: 'scraps', h: 0.12 }, { m: 'dry', h: 0.15 }, { m: 'scraps', h: 0.12 }],
          falling: ['peel', 'eggshell', 'dryLeaf', 'dryLeaf'],
        },
      },
      {
        title: { en: 'Stir twice a week' },
        body: { en: 'Mix from the bottom up every three or four days. It may feel warm, and that is good.' },
        why: { en: 'Heat means the microbes are busy.' },
        days: { from: 4, to: 30 },
        scene: { vessel: 'bin', layers: [{ m: 'half', h: 0.55 }], tool: 'fork', steam: true },
      },
      {
        title: { en: 'Close it and rest' },
        body: { en: 'When the bin is full, stop adding. Close the lid and stir once a week.' },
        why: { en: 'Fresh peels keep restarting the clock. Start a second bin for them.' },
        days: { from: 30, to: 90 },
        scene: { vessel: 'bin', layers: [{ m: 'compost', h: 0.3 }, { m: 'half', h: 0.35 }], cover: 'lid', sky: 'wait', mood: 'sleepy' },
      },
      {
        title: { en: 'Sieve and use' },
        body: { en: 'Spread it in the shade for a day, then sieve it. Big bits go back in the bin.' },
        days: { from: 60, to: 90 },
        scene: { vessel: 'bin', layers: [{ m: 'compost', h: 0.4 }], tool: 'sieve', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'Dark, crumbly and no longer warm' },
      { en: 'Smells of earth, not of food' },
      { en: 'You cannot tell what the peels were' },
    ],
    use: {
      mix: { compost: 1, rest: 3 },
      scene: { vessel: 'plant', falling: ['compost', 'compost'], mood: 'happy' },
      how: [
        { en: 'Mix it into the soil when you pot or repot.' },
        { en: 'For a plant already in its pot, loosen the top soil and mix in two handfuls.' },
      ],
      often: { en: 'A light top-up every two months while the plant is growing.' },
      keeps: { en: 'Keeps for months in a cool, covered place.' },
    },
    problems: [
      { sign: { en: 'Bad smell' }, fix: { en: 'Too many wet peels. Add plenty of dry leaves and mix well.' } },
      { sign: { en: 'White maggots' }, fix: { en: 'They do no harm, but it is too wet. Bury the peels and cover with dry leaves.' } },
      { sign: { en: 'White fuzz' }, fix: { en: 'That is good fungus at work. Just mix it in.' } },
      { sign: { en: 'Nothing is rotting' }, fix: { en: 'It is too dry. Sprinkle water and add fresh peels.' } },
    ],
    keepOut: [
      { item: 'meat', name: { en: 'Meat, fish, bones' } },
      { item: 'milk', name: { en: 'Milk, paneer' } },
      { item: 'oil', name: { en: 'Oily food' } },
      { item: 'plastic', name: { en: 'Plastic, stickers' } },
    ],
    season: {
      summer: { en: 'Keep the bin in the shade and sprinkle water if it dries.' },
      monsoon: { en: 'Use extra dry leaves. Save a sackful before the rains.' },
    },
    careful: [{ en: 'Never use half-ready compost near roots. It heats up as it rots and can burn them.' }],
  },

  {
    id: 'vermi',
    kind: 'compost',
    name: { en: 'Vermicompost', bn: 'কেঁচো সার', hi: 'केंचुआ खाद' },
    tagline: { en: 'Let the worms do the cooking' },
    intro: { en: 'Red worms eat your peels and leave behind one of the best plant foods you can make at home.' },
    accent: '#A8475A',
    tint: '#F8E8EA',
    have: ['scraps', 'dung'],
    readyDays: { min: 60, max: 90 },
    effort: 'some',
    smell: 'none',
    cover: {
      vessel: 'bin',
      layers: [{ m: 'bedding', h: 0.2 }, { m: 'compost', h: 0.3 }, { m: 'scraps', h: 0.12 }],
      worms: 3, falling: ['peel'], mood: 'happy',
    },
    batches: [
      { scale: 1, makes: { qty: 0.5, unit: 'bucket' } },
      { scale: 2, makes: { qty: 1, unit: 'bucket' } },
    ],
    ingredients: [
      {
        id: 'worms', item: 'worm', name: { en: 'Red composting worms' }, qty: 250, unit: 'g',
        swap: { en: 'Ask a vermicompost seller for Eisenia fetida. Garden earthworms will not live in a bin.' },
      },
      {
        id: 'bedding', item: 'cocopeat', name: { en: 'Damp cocopeat' }, qty: 0.5, unit: 'bucket',
        swap: { en: 'Torn plain newspaper, soaked and squeezed, works too.' },
      },
      { id: 'dung', item: 'dung', name: { en: 'Old, dry cow dung' }, qty: 1000, unit: 'g' },
      { id: 'feed', item: 'peel', name: { en: 'Chopped peels, each day' }, qty: 125, unit: 'g' },
    ],
    steps: [
      {
        title: { en: 'Make a worm house' },
        body: { en: 'Take a wide, shallow tub. Make small holes in the base and sides, and set it on bricks in the shade.' },
        why: { en: 'Worms breathe through damp skin. They need air, and water must never collect.' },
        days: { from: 1 },
        scene: { vessel: 'bin', layers: [], sky: 'shade', mood: 'happy' },
      },
      {
        title: { en: 'Make the bed' },
        body: { en: 'Spread the damp bedding, then the old dung on top. Leave it for two days to be sure it stays cool.' },
        why: { en: 'Fresh dung heats up and kills worms. It must be old and dry.' },
        days: { from: 1, to: 3 },
        uses: ['bedding', 'dung'],
        scene: { vessel: 'bin', layers: [{ m: 'bedding', h: 0.25 }, { m: 'soil', h: 0.1 }], falling: ['cocopeat', 'dung'] },
      },
      {
        title: { en: 'Welcome the worms' },
        body: { en: 'Put the worms gently on top and let them dig down on their own. Cover with a damp sack.' },
        why: { en: 'Worms hate light, so they go down by themselves.' },
        days: { from: 3 },
        uses: ['worms'],
        scene: { vessel: 'bin', layers: [{ m: 'bedding', h: 0.25 }, { m: 'soil', h: 0.15 }], worms: 3, falling: ['worm', 'worm'], mood: 'happy' },
      },
      {
        title: { en: 'Feed a little' },
        body: { en: 'Bury a small handful of chopped peels in a new corner. Feed again only when the last lot is nearly gone.' },
        why: { en: 'Worms eat about half their weight in a day. Extra food rots and heats the bin.' },
        days: { from: 5, to: 60 },
        uses: ['feed'],
        scene: { vessel: 'bin', layers: [{ m: 'compost', h: 0.25 }, { m: 'bedding', h: 0.15 }, { m: 'scraps', h: 0.1 }], worms: 3, falling: ['peel', 'greenLeaf'] },
      },
      {
        title: { en: 'Keep it damp and cool' },
        body: { en: 'Sprinkle water when the top feels dry. Never pour. Keep the sack on.' },
        why: { en: 'Above 35°C worms die, so shade matters more than anything else.' },
        days: { from: 5, to: 60 },
        scene: { vessel: 'bin', layers: [{ m: 'compost', h: 0.4 }, { m: 'half', h: 0.12 }], worms: 3, tool: 'can', sky: 'shade' },
      },
      {
        title: { en: 'Move the worms, take the gold' },
        body: { en: 'Push everything to one side and put fresh food on the other. In a week or two the worms move across. Scoop up what they left.' },
        days: { from: 60, to: 90 },
        scene: { vessel: 'bin', layers: [{ m: 'compost', h: 0.5 }], worms: 2, tool: 'sieve', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'Looks like used tea leaves' },
      { en: 'Black, light and loose' },
      { en: 'No food left to see, and no smell' },
    ],
    use: {
      mix: { compost: 1, rest: 4 },
      scene: { vessel: 'plant', falling: ['compost', 'compost'], mood: 'happy' },
      how: [
        { en: 'Mix it into potting soil when you plant.' },
        { en: 'Or sprinkle two handfuls around the plant and water it in.' },
      ],
      often: { en: 'Once a month while the plant is growing or flowering.' },
      keeps: { en: 'Keeps for up to a year if stored cool, dark and slightly damp.' },
    },
    problems: [
      { sign: { en: 'Worms are escaping' }, fix: { en: 'It is too wet, too hot or too sour. Add dry bedding and move it to the shade.' } },
      { sign: { en: 'It smells' }, fix: { en: 'Too much food. Stop feeding for a week and add dry bedding.' } },
      { sign: { en: 'Red ants' }, fix: { en: 'Stand the legs or bricks in water, so ants cannot climb in.' } },
      { sign: { en: 'Worms are few and thin' }, fix: { en: 'It is too dry or there is too little food. Sprinkle water and feed a bit more.' } },
    ],
    keepOut: [
      { item: 'citrus', name: { en: 'Lemon, orange' } },
      { item: 'oil', name: { en: 'Oily, spicy food' } },
      { item: 'meat', name: { en: 'Meat, fish' } },
      { item: 'milk', name: { en: 'Milk, curd' } },
    ],
    season: {
      summer: { en: 'The hardest time for worms. Keep the sack wet and the bin in full shade.' },
      monsoon: { en: 'Keep rain out completely, because worms drown in standing water.' },
    },
    careful: [
      { en: 'The brown water that drips from the bin can carry germs. Do not spray it on leaves or food plants.' },
    ],
  },

  {
    id: 'panchagavya',
    kind: 'liquid',
    name: { en: 'Panchagavya', bn: 'পঞ্চগব্য', hi: 'पंचगव्य' },
    tagline: { en: 'The five-gift tonic for leaves and flowers' },
    intro: { en: 'Five things from the cow, fermented with fruit and jaggery. A little goes a very long way.' },
    nameNote: {
      en: 'Looking for panchamrit? That is the prayer offering of milk, curd, ghee, honey and sugar. Panchagavya is its garden cousin, and the one with a published recipe for plants.',
    },
    accent: '#B07A1E',
    tint: '#FAF0D9',
    have: ['dung'],
    readyDays: { min: 30, max: 30 },
    effort: 'daily',
    smell: 'strong',
    cover: {
      vessel: 'drum', layers: [{ m: 'gold', h: 0.65 }],
      falling: ['milk', 'banana', 'coconut', 'jaggery'], mood: 'happy',
    },
    batches: [
      { scale: 1, makes: { qty: 4000, unit: 'ml' } },
      { scale: 2, makes: { qty: 8000, unit: 'ml' } },
    ],
    ingredients: [
      { id: 'dung', item: 'dung', name: { en: 'Fresh cow dung' }, qty: 700, unit: 'g' },
      { id: 'ghee', item: 'ghee', name: { en: 'Cow ghee' }, qty: 100, unit: 'g' },
      { id: 'urine', item: 'urine', name: { en: 'Cow urine' }, qty: 1000, unit: 'ml' },
      { id: 'water', item: 'water', name: { en: 'Water' }, qty: 1000, unit: 'ml' },
      { id: 'milk', item: 'milk', name: { en: 'Cow milk' }, qty: 300, unit: 'ml' },
      { id: 'curd', item: 'curd', name: { en: 'Curd' }, qty: 200, unit: 'ml' },
      { id: 'coconut', item: 'coconut', name: { en: 'Tender coconut water' }, qty: 300, unit: 'ml' },
      { id: 'jaggery', item: 'jaggery', name: { en: 'Jaggery' }, qty: 300, unit: 'g' },
      { id: 'banana', item: 'banana', name: { en: 'Very ripe banana' }, qty: 1, unit: 'count' },
    ],
    steps: [
      {
        title: { en: 'Rub ghee into dung' },
        body: { en: 'Mix the two well in a wide plastic or clay pot. Never use metal.' },
        why: { en: 'The brew turns acidic and eats into metal.' },
        days: { from: 1 },
        uses: ['dung', 'ghee'],
        scene: { vessel: 'drum', layers: [{ m: 'slurry', h: 0.2 }], falling: ['dung', 'ghee'] },
      },
      {
        title: { en: 'Mix morning and evening' },
        body: { en: 'Keep it in the shade under a thin cloth. Mix it twice a day for three days.' },
        why: { en: 'The cloth lets it breathe and keeps flies out.' },
        days: { from: 1, to: 3 },
        scene: { vessel: 'drum', layers: [{ m: 'slurry', h: 0.22 }], tool: 'stir', sky: 'wait' },
      },
      {
        title: { en: 'Add urine and water' },
        body: { en: 'Pour both in and stir well. Keep stirring twice a day.' },
        why: { en: 'Stirring brings in air. Without it the brew goes foul.' },
        days: { from: 4, to: 18 },
        uses: ['urine', 'water'],
        scene: { vessel: 'drum', layers: [{ m: 'slurry', h: 0.45 }], falling: ['urine', 'water'], tool: 'stir' },
      },
      {
        title: { en: 'Add the sweet things' },
        body: { en: 'Mash the banana and melt the jaggery in the coconut water. Add them with the milk and curd.' },
        why: { en: 'Sugar feeds the microbes, and curd adds a fresh team of them.' },
        days: { from: 19 },
        uses: ['milk', 'curd', 'coconut', 'jaggery', 'banana'],
        scene: { vessel: 'drum', layers: [{ m: 'brew', h: 0.6 }], falling: ['milk', 'curd', 'coconut', 'jaggery', 'banana'] },
      },
      {
        title: { en: 'Let it bubble' },
        body: { en: 'Cover with cloth, not a tight lid. Stir twice a day until day 30.' },
        why: { en: 'It gives off gas. A sealed container can burst.' },
        days: { from: 19, to: 30 },
        scene: { vessel: 'drum', layers: [{ m: 'gold', h: 0.65 }], cover: 'cloth', sky: 'wait', steam: true, mood: 'sleepy' },
      },
      {
        title: { en: 'Strain it' },
        body: { en: 'Pour it through a cloth twice. Any bits left in will block a sprayer.' },
        days: { from: 30 },
        scene: { vessel: 'drum', layers: [{ m: 'gold', h: 0.55 }], tool: 'strain', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'Smells sweet and sour, like ripe fruit' },
      { en: 'Golden brown, with few new bubbles' },
      { en: 'If it smells rotten, throw it on the compost heap' },
    ],
    use: {
      dilute: { feedMl: 30, waterMl: 1000 },
      scene: { vessel: 'plant', tool: 'spray', sky: 'sun', mood: 'happy' },
      how: [
        { en: 'Spray the leaves early in the morning or in the evening.' },
        { en: 'Or water the soil with the same mix.' },
      ],
      often: { en: 'Every 15 days while growing. Stop once the flowers open.' },
      keeps: { en: 'Keeps for about three months in the shade. Stir it every week.' },
    },
    problems: [
      { sign: { en: 'Maggots inside' }, fix: { en: 'Flies got in. Remove them, and tie the cloth on tightly.' } },
      { sign: { en: 'Rotten smell' }, fix: { en: 'It was not stirred enough. Do not use it on plants. Start again.' } },
      { sign: { en: 'Leaf tips turn brown after spraying' }, fix: { en: 'The mix was too strong or the sun was hot. Rinse the leaves and halve the dose.' } },
    ],
    season: {
      summer: { en: 'It ferments faster. Keep it in deep shade and never miss a stir.' },
      monsoon: { en: 'Do not spray if rain is coming. It will only wash off.' },
    },
    careful: [
      { en: 'This is for plants only. Never drink it, and label the container.' },
      HANDS,
      NOT_ON_SALAD,
    ],
  },

  {
    id: 'jeevamrut',
    kind: 'liquid',
    name: { en: 'Jeevamrut', bn: 'জীবামৃত', hi: 'जीवामृत' },
    tagline: { en: 'Wakes up tired soil in four days' },
    intro: { en: 'A fast brew that fills the soil with helpful microbes. Make it, use it, and make it fresh next time.' },
    accent: '#6B5A40',
    tint: '#F3EDE3',
    have: ['dung', 'quick'],
    readyDays: { min: 4, max: 4 },
    effort: 'daily',
    smell: 'strong',
    cover: { vessel: 'drum', layers: [{ m: 'brew', h: 0.7 }], falling: ['jaggery', 'besan', 'soil'], mood: 'happy' },
    batches: [
      { scale: 0.5, makes: { qty: 5000, unit: 'ml' } },
      { scale: 1, makes: { qty: 10000, unit: 'ml' } },
    ],
    ingredients: [
      { id: 'dung', item: 'dung', name: { en: 'Fresh cow dung' }, qty: 1000, unit: 'g' },
      { id: 'urine', item: 'urine', name: { en: 'Cow urine' }, qty: 1000, unit: 'ml' },
      { id: 'jaggery', item: 'jaggery', name: { en: 'Jaggery' }, qty: 50, unit: 'g' },
      { id: 'besan', item: 'besan', name: { en: 'Besan (gram flour)' }, qty: 25, unit: 'g' },
      { id: 'soil', item: 'soil', name: { en: 'Soil from under a healthy tree' }, qty: 100, unit: 'g' },
      {
        id: 'water', item: 'water', name: { en: 'Water' }, qty: 8000, unit: 'ml',
        swap: { en: 'Leave tap water open overnight first, so the chlorine escapes.' },
      },
    ],
    steps: [
      {
        title: { en: 'Break up the lumps' },
        body: { en: 'Mix the dung, jaggery, besan and soil with a little water, each on its own, until smooth.' },
        why: { en: 'Microbes cannot get into a lump.' },
        days: { from: 1 },
        uses: ['dung', 'jaggery', 'besan', 'soil'],
        scene: { vessel: 'drum', layers: [{ m: 'slurry', h: 0.2 }], falling: ['dung', 'jaggery', 'besan', 'soil'] },
      },
      {
        title: { en: 'Put it all together' },
        body: { en: 'Pour everything into a plastic drum with the urine and the rest of the water. Leave some space at the top.' },
        why: { en: 'It will froth, so it needs room.' },
        days: { from: 1 },
        uses: ['urine', 'water'],
        scene: { vessel: 'drum', layers: [{ m: 'brew', h: 0.55 }], falling: ['urine', 'water', 'water'] },
      },
      {
        title: { en: 'Stir three times a day' },
        body: { en: 'Morning, noon and evening. Stir well for ten minutes, then put the cloth back.' },
        why: { en: 'These microbes need air, and stirring is how they get it.' },
        days: { from: 1, to: 4 },
        scene: { vessel: 'drum', layers: [{ m: 'brew', h: 0.65 }], tool: 'stir', sky: 'wait', steam: true },
      },
      {
        title: { en: 'Use it fresh' },
        body: { en: 'On day four, add water and pour it on damp soil. Use all of it within four days.' },
        why: { en: 'After that the microbes run out of food and die off.' },
        days: { from: 4, to: 8 },
        scene: { vessel: 'plant', tool: 'can', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'Light froth on top' },
      { en: 'Smells sour and earthy, not rotten' },
      { en: 'Even brown, with no lumps' },
    ],
    use: {
      dilute: { feedMl: 100, waterMl: 1000 },
      scene: { vessel: 'plant', tool: 'can', mood: 'happy' },
      how: [
        { en: 'Pour it on damp soil in the morning or evening.' },
        { en: 'A covering of dry leaves on the pot helps the microbes settle in.' },
      ],
      often: { en: 'Once a month, and no more than three times in a season.' },
      keeps: { en: 'Does not keep. Use it within four days.' },
    },
    problems: [
      { sign: { en: 'Rotten egg smell' }, fix: { en: 'It ran out of air. Do not use it. Stir more next time.' } },
      { sign: { en: 'No froth by day three' }, fix: { en: 'It is too cold, or the water had chlorine. Move it somewhere warm and wait a day or two.' } },
      { sign: { en: 'Plants grow tall and weak' }, fix: { en: 'You are using it too often. Skip a month.' } },
    ],
    season: {
      summer: { en: 'Keep it in deep shade. It may be ready a day early.' },
      monsoon: { en: 'Skip it when the soil is already soaked.' },
    },
    careful: [HANDS, NOT_ON_SALAD, { en: 'Cover the drum so that children, pets and mosquitoes stay out.' }],
  },

  {
    id: 'mustard',
    kind: 'liquid',
    name: { en: 'Mustard cake feed', bn: 'সর্ষের খোলের জল', hi: 'सरसों खली का पानी' },
    tagline: { en: 'Two ingredients, strong green growth' },
    intro: { en: 'The classic terrace-garden feed. Just mustard cake and water, but always thin it down.' },
    accent: '#8A7A12',
    tint: '#F5F2D8',
    have: ['quick'],
    readyDays: { min: 3, max: 4 },
    effort: 'easy',
    smell: 'strong',
    cover: { vessel: 'drum', layers: [{ m: 'gold', h: 0.55 }], falling: ['khali', 'water'], mood: 'happy' },
    batches: [
      { scale: 1, makes: { qty: 1000, unit: 'ml' } },
      { scale: 2, makes: { qty: 2000, unit: 'ml' } },
    ],
    ingredients: [
      { id: 'khali', item: 'khali', name: { en: 'Mustard cake (sarson khali)' }, qty: 100, unit: 'g' },
      { id: 'water', item: 'water', name: { en: 'Water' }, qty: 1000, unit: 'ml' },
    ],
    steps: [
      {
        title: { en: 'Soak the cake' },
        body: { en: 'Break it into small bits and drop them into the water, in an old bucket.' },
        days: { from: 1 },
        uses: ['khali', 'water'],
        scene: { vessel: 'drum', layers: [{ m: 'water', h: 0.5 }], falling: ['khali', 'khali'] },
      },
      {
        title: { en: 'Cover and stir daily' },
        body: { en: 'Keep it loosely covered in the shade, away from windows. Stir once a day.' },
        why: { en: 'It smells strong while it ferments. That is normal.' },
        days: { from: 1, to: 4 },
        scene: { vessel: 'drum', layers: [{ m: 'gold', h: 0.52 }], tool: 'stir', sky: 'wait', steam: true },
      },
      {
        title: { en: 'Strain and thin it' },
        body: { en: 'Strain it, then mix it with ten times as much fresh water until it looks like weak tea.' },
        why: { en: 'Used neat, it burns roots.' },
        days: { from: 4 },
        scene: { vessel: 'drum', layers: [{ m: 'gold', h: 0.45 }], tool: 'strain', mood: 'happy' },
      },
      {
        title: { en: 'Pour at the base' },
        body: { en: 'Water the plant first, then pour the feed on the soil. Keep it off the leaves.' },
        days: { from: 4 },
        scene: { vessel: 'plant', tool: 'can', mood: 'happy' },
      },
    ],
    ready: [
      { en: 'The cake has melted into the water' },
      { en: 'Yellow-brown, with small bubbles' },
    ],
    use: {
      dilute: { feedMl: 100, waterMl: 1000 },
      scene: { vessel: 'plant', tool: 'can', mood: 'happy' },
      how: [{ en: 'Good for roses, leafy plants and most vegetables that are growing fast.' }],
      often: { en: 'Every three weeks in the growing season.' },
      keeps: { en: 'Make only what you need. Use it within a day or two.' },
    },
    problems: [
      { sign: { en: 'Lots of leaves, no flowers' }, fix: { en: 'Too much nitrogen. Stop this feed until the plant has flowered.' } },
      { sign: { en: 'Leaf edges look burnt' }, fix: { en: 'It was too strong. Flush the pot with plain water and skip the next feed.' } },
      { sign: { en: 'White fungus on the soil' }, fix: { en: 'Bits of cake were left in. Scrape them off and strain better next time.' } },
    ],
    season: {
      summer: { en: 'Avoid it on very hot days. It heats up as it breaks down.' },
      monsoon: { en: 'Stop through the rains. It stays wet, rots and brings fungus.' },
    },
    careful: [
      { en: 'Never use it on gerbera. It can kill the plant.' },
      { en: 'Skip it for bougainvillea too, because it brings leaves instead of flowers.' },
    ],
  },
];

export const getCompostGuide = (id: string) => compostGuides.find((g) => g.id === id);
