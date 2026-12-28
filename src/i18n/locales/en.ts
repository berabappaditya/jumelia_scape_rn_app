/**
 * English — the source of truth.
 *
 * Every other locale is a deep-partial of this object's shape, so this file
 * defines both the copy and the contract. Adding a key here immediately shows up
 * as missing in every other locale when `npm run i18n` runs.
 *
 * Three rules hold throughout:
 *
 *  - **Never build a sentence by concatenation.** Word order differs between
 *    these languages. Where a value appears inside a sentence, the whole
 *    sentence is a function taking the value.
 *  - **Numbers go through `num`** into the reader's own numerals, inside those
 *    sentence functions, because the function is the only place that knows where
 *    the number sits.
 *  - **No user-facing string lives anywhere else.** If you find yourself typing
 *    text inside a component, it belongs here.
 */

export const en = {
  appName: 'Jumelia Scape',
  preview: 'Early preview. Plant content is still being reviewed.',

  // ---- Navigation -------------------------------------------------------
  navGarden: 'My Garden',
  navSeason: 'Season',
  navDiscover: 'Discover',
  navSettings: 'Settings',

  back: 'Back',
  tabNow: 'Now',
  tabSeason: 'Season',
  tabGuide: 'Guide',

  // ---- Garden -----------------------------------------------------------
  gardenEmpty: 'No plants yet',
  gardenEmptyBody: 'Add a plant and you will get care guidance straight away.',
  addPlant: 'Add a plant',
  plantCount: (n: number) => (n === 1 ? '1 plant' : `${n} plants`),
  inYourGarden: 'In your garden',

  // ---- Now --------------------------------------------------------------
  nothingDue: 'Nothing needed today',
  nothingDueBody: 'This plant is fine. Check back when something changes.',
  currently: 'Right now',
  dimWater: 'Water',
  dimLight: 'Light',
  dimFeed: 'Feed',
  dimPrune: 'Prune',
  dimRepot: 'Repot',
  notKnownYet: 'Not recorded yet',
  why: 'Why?',

  // ---- Season -----------------------------------------------------------
  seasonNow: (name: string) => `${name} right now`,
  thisSeason: 'This season',
  seasonNoEntry: 'Nothing changes for this plant this season.',
  watchFor: 'Watch for',
  phase: 'Stage',
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'],
  phaseNames: {
    'active-growth': 'Growing',
    flowering: 'Flowering',
    fruiting: 'Fruiting',
    'semi-dormant': 'Resting',
    dormant: 'Dormant',
    'stress-survival': 'Under stress',
  } as Record<string, string>,

  // ---- Weather ----------------------------------------------------------
  weather: 'Weather',
  weatherFeelsLike: 'Feels like',
  weatherHumidity: 'Humidity',
  weatherRainToday: 'Rain today',
  weatherWind: 'Wind',
  weatherHigh: 'High',
  weatherLow: 'Low',
  weatherUnavailable: 'Weather is not available right now',
  weatherOffline: 'No connection — showing the last reading',
  weatherEnable: 'Show local weather',
  weatherEnableBody:
    'Uses your location once to fetch the current conditions. Nothing is stored and your care advice does not change.',
  weatherTemp: (c: number) => `${c}°`,
  weatherPercent: (n: number) => `${n}%`,
  weatherMm: (mm: number) => `${mm} mm`,
  weatherKmh: (k: number) => `${k} km/h`,
  weatherUpdated: (time: string) => `Updated ${time}`,
  /** WMO weather interpretation codes, grouped. */
  weatherCodes: {
    clear: 'Clear',
    mainlyClear: 'Mainly clear',
    partlyCloudy: 'Partly cloudy',
    overcast: 'Overcast',
    fog: 'Fog',
    drizzle: 'Drizzle',
    freezingDrizzle: 'Freezing drizzle',
    rainLight: 'Light rain',
    rain: 'Rain',
    rainHeavy: 'Heavy rain',
    freezingRain: 'Freezing rain',
    snow: 'Snow',
    showers: 'Showers',
    showersHeavy: 'Heavy showers',
    snowShowers: 'Snow showers',
    thunderstorm: 'Thunderstorm',
    thunderstormHail: 'Thunderstorm with hail',
    unknown: 'Unknown',
  } as Record<string, string>,

  // ---- Location ---------------------------------------------------------
  location: 'Location',
  locationNotSet: 'Not set',
  locationAllow: 'Allow location',
  locationDenied: 'Location is turned off',
  locationDeniedBody:
    'The app works exactly the same without it — you just will not see live weather. You can turn it on in your phone settings.',
  locationFinding: 'Finding your location…',
  locationClear: 'Forget my location',
  locationPrivacy:
    'Your position is rounded to about 10 km before it leaves the phone, used only to fetch weather, and never saved.',

  // ---- Picture guide ----------------------------------------------------
  picTitle: 'Picture guide',
  picIntro: 'One picture, one job at a time. Start with the first card.',
  picStartHere: 'Start here',
  picSteps: (n: number) => (n === 1 ? '1 step' : `${n} steps`),
  picStepOf: (n: number, total: number) => `Step ${n} of ${total}`,
  picBack: 'Back',
  picNext: 'Next',
  picDone: 'Done',
  picClose: 'Close',
  picAvoid: 'Watch out',
  // Units on the drawings, keyed by the shorthand the scenes use.
  picUnit: { cm: 'cm', mm: 'mm', g: 'g', kg: 'kg', L: 'L', s: 's', min: 'min', tsp: 'tsp', tbsp: 'tbsp' },
  picProblemTitle: 'What do you see?',
  picProblemIntro: 'Tap the picture that looks like your plant.',
  picMeans: 'What it means',
  picDoNow: 'Do this now',
  picYearTitle: 'The year on one card',
  picYearFlowers: 'Flowers',
  picYearFeed: 'Feed',
  picYearCut: 'Main prune',
  picYearRepot: 'Repot',
  picYearNow: (month: string) => `You are in ${month}`,
  picCheckTitle: 'Why is it not flowering?',
  picCheckIntro: 'Answer for your own plant. The picture blooms as you get things right.',
  picCheckYes: 'Yes',
  picCheckNo: 'Not yet',
  picCheckScore: (n: number, total: number) => `${n} of ${total} right`,
  picCheckFirst: 'Fix this first',
  picCheckAllGood: 'Everything is right. Now give it a few weeks.',
  picCheckHow: 'Show me how',
  picPlanTitle: 'What to do each month',
  picPlanIntro: 'Tap any month.',
  picPlanNow: 'This month',
  picPlanJob: 'Your job',
  picPlanWatch: 'Watch for',
  picPlanPrev: 'Previous month',
  picPlanNext: 'Next month',
  picVarTitle: 'Pick your colour',
  picVarIntro: 'Buy it while it is in colour. Name labels are often wrong.',
  picVarAll: 'All',
  picVarTag: { pot: 'Good in pots', two: 'Two colours', leaf: 'Patterned leaves' },
  picFullGuide: 'Read the full written guide',
  picFullGuideHide: 'Hide the full written guide',

  // ---- Guide: stages ----------------------------------------------------
  // The guide is ordered the way the plant's life runs, not the way the content
  // model is shaped. Before this it opened with planting and put the potting mix
  // *after* it, which is the one order that cannot be followed: you cannot pot a
  // plant into a mix you have not made yet.
  //
  // Each stage title is a moment in time; each intro says who should be reading
  // it and when. A reader should be able to tell from the intro alone whether
  // this stage is their problem today.
  stageStart: 'Before you plant',
  stageStartIntro:
    'Read these in order, on the day you bring the plant home. Most pot failures are decided in this first hour and only show up months later.',
  stageDaily: 'Everyday care',
  stageDailyIntro: 'The few things you will do again and again, for as long as you have the plant.',
  stageGrow: 'As it grows',
  stageGrowIntro:
    'Cutting it back, moving it to a bigger pot, and getting it to flower. Come here once it is settled.',
  stageTrouble: 'When something looks wrong',
  stageTroubleIntro:
    'Work out which of the four it is before you treat anything. The wrong guess costs weeks.',
  stageMore: 'Going further',
  stageMoreIntro: 'Worth knowing, but nothing here is urgent.',
  stageSections: (n: number) => (n === 1 ? '1 section' : `${n} sections`),

  // ---- Guide: section titles -------------------------------------------
  // Titles are what the reader is trying to do, not what the data is called.
  // "Potting mix" is a noun on a shelf; "Get the potting mix ready" is the job.
  guideVarieties: 'Which one do you have?',
  guideMix: 'Get the potting mix ready',
  guideSetup: 'Planting it in the pot',
  guideLight: 'Where to keep it',
  guideWatering: 'Watering',
  guideFeeding: 'Feeding',
  guideRoutine: 'Small regular jobs',
  guidePruning: 'Pruning',
  guideRepotting: 'Repotting',
  guideFlowering: 'Getting it to flower',
  // Only drawn for plants grown for a thickened trunk or base. One plant today,
  // and it is the reason people grow that plant — so it gets a section title of
  // its own rather than a bullet inside repotting.
  guideCaudex: 'Shaping the caudex',
  guidePests: 'Insects & pests',
  guideDiseases: 'Diseases on this plant',
  guideCommonDiseases: 'Diseases common to all pots',
  guideDeficiency: 'Reading the leaves',
  guideOtherProblems: 'Other problems',
  guidePropagation: 'Growing more plants',
  guideTerms: 'Local names',
  guideAbout: 'About this plant',
  guideNothing: 'Nothing recorded for this plant yet.',
  guideContents: 'In this guide',

  // ---- Guide: repotting -------------------------------------------------
  // The method is shared across every plant; the months, the interval and the
  // signs come from this plant's own record. The labels below have to make that
  // split obvious, or a reader will take the general advice for a specific
  // instruction.
  repotWhy: 'Why it matters',
  repotThisPlant: 'For this plant',
  repotHowOften: 'How often',
  repotBestMonths: 'Best months',
  repotSigns: 'Signs it is time',
  repotWhenGeneral: 'Picking the moment',
  repotPotSize: 'What size pot',
  repotSteps: 'How to do it',
  repotAfter: 'The first few weeks after',
  repotMistakes: 'What goes wrong',
  repotEveryMonths: (months: number) =>
    months === 12
      ? 'About once a year'
      : months % 12 === 0
        ? `About every ${months / 12} years`
        : `About every ${months} months`,
  repotMethodNote: 'The method below is the same for any plant in a pot.',

  // ---- Guide: diseases --------------------------------------------------
  diseaseTriage: 'Which is it?',
  diseaseTriageThen: 'Then',
  diseaseLadder: 'Before you spray anything',
  diseaseWhatYouSee: 'What you see',
  diseaseWhy: 'Why it happens',
  diseaseWorstWhen: 'Worst when',
  diseasePrevent: 'Stopping it coming back',
  diseaseSharedNote:
    'These affect any plant grown in a pot, not only this one. Your plant’s own problems are in the sections above.',
  spraySafetyTitle: 'Spraying safely',

  // ---- Guide: labels ----------------------------------------------------
  beforeYouStart: 'Before you start',
  howToPlant: 'How to plant it',
  potSize: 'Pot size',
  theMix: 'The mix',
  mixAdditives: 'Add to the mix',
  soilPh: 'Soil pH',
  containerChoice: 'The container',
  refreshEvery: 'Refresh the mix',
  whenToWater: 'When to water',
  howToWater: 'How to water',
  howOften: 'How often',
  signsTooMuch: 'Signs of too much water',
  signsTooLittle: 'Signs of too little water',
  beCareful: 'Be careful',
  placement: 'Where to put it',
  seasonalProtection: 'Through the year',
  feedingPrinciple: 'The principle',
  organicFeeds: 'Organic options',
  chemicalFeeds: 'Other options',
  doNotUse: 'Do not use',
  overFeeding: 'Signs of overfeeding',
  skipFeedWhen: 'Skip feeding when',
  applicationRate: 'How much',
  applicationMethod: 'How to apply',
  safetyLabel: 'Safety',
  availability: 'Availability',
  feedEvery: (days: number) => (days === 1 ? 'Every day' : `Every ${days} days`),
  toolsAndHygiene: 'Tools & hygiene',
  aftercare: 'Afterwards',
  howMuchToCut: 'How much to take off',
  cutPercent: (min: number, max: number) =>
    min === max ? `About ${min}% of the plant` : `About ${min}–${max}% of the plant`,
  whyItWorks: 'Why this works',
  howHard: 'How much',
  theRisk: 'The risk',
  whenToDoIt: 'When',
  whyNotFlowering: 'Why is it not flowering?',
  // ---- Guide: caudex ----------------------------------------------------
  caudexWhatMakesIt: 'Which plants grow one',
  caudexWhen: 'When to do it',
  caudexMistakes: 'What goes wrong',
  youWillSee: 'What you see',
  whatToDo: 'What to do',
  afterFlowering: 'After flowering',
  whenItStrikes: 'When it strikes',
  worstMonths: 'Worst months',
  treatCultural: 'First — change the conditions',
  treatOrganic: 'Next — organic treatment',
  treatChemical: 'Last resort — chemical',
  likelyCauses: 'Likely causes',
  whatToTake: 'What to take',
  rootingMedium: 'Rooting medium',
  daysToRoot: 'Time to root',
  daysRange: (min: number, max: number) => `${min}–${max} days`,
  whatGoesWrong: 'What usually goes wrong',
  worthKnowing: 'Worth knowing',
  frequencyLabel: 'How often',
  howLabel: 'How',
  meansLabel: 'Means',
  sevCritical: 'Critical',
  sevImportant: 'Important',
  matureSize: 'Grows to',
  toxicityLabel: 'Safety',
  sunHours: (h: number) => `${h} hours of direct sun`,
  firstBloom: 'First flowers',
  monthsRange: (min: number, max: number) => `${min}–${max} months`,
  substitutesLabel: 'Or use',
  guideDepth: (n: number, total: number) => `${n} of ${total} sections`,

  // ---- Provenance & confidence -----------------------------------------
  // The Sources card was removed from the guide; these remain for the care
  // confidence meter and for repo tooling.
  tierA: 'University source',
  tierB: 'Horticultural body',
  tierC: 'Unverified source',
  tierNone: 'Not yet sourced',
  confHigh: 'For your conditions',
  confMedium: 'Adjusted for the season',
  confLow: 'General guidance',

  // ---- Ritu -------------------------------------------------------------
  // Transliterated, not translated to "Spring"/"Summer" — the whole point of the
  // model is that it is not the four Western seasons.
  rituNames: {
    vasant: 'Vasanta',
    grishma: 'Grishma',
    varsha: 'Varsha',
    sharad: 'Sharad',
    hemant: 'Hemanta',
    shishir: 'Shishira',
  } as Record<string, string>,

  // ---- Labels -----------------------------------------------------------
  difficulty: 'Difficulty',
  growthHabit: 'Habit',
  family: 'Family',
  native: 'Native to',
  lifespan: 'Lifespan',
  drainage: 'Drainage',
  avoid: 'Avoid',
  symptoms: 'Signs',
  causes: 'Cause',
  treatment: 'What to do',
  prevention: 'Prevention',
  method: 'Method',
  bestMonths: 'Best months',
  steps: 'Steps',
  technique: 'How to cut',
  doNotPrune: 'Do not prune in',
  bloomsOn: 'Flowers on',
  bloomSeason: 'Flowering months',
  years: 'years',
  litres: 'litres',

  // ---- Engine values ----------------------------------------------------
  // The care engine returns data, not sentences (src/care/engine.ts). These turn
  // its tagged values into readable copy.
  waterEvery: (days: number) => (days === 1 ? 'Every day' : `Every ${days} days`),
  lightNeed: (requirement: string, hours?: number) =>
    hours ? `${requirement} · ${hours}h direct sun` : requirement,
  indoorRuledOut: 'Will not do well indoors',
  feedNow: 'Feed this month',
  feedStop: 'Do not feed now',
  feedNotThisMonth: 'Not a feeding month',
  feedNextMonths: (months: string) => `Feeding months are ${months}`,
  pruneBlocked: 'Do not prune this month',
  repotEvery: (months: number) => `About every ${months} months`,
  dueFeeding: 'Feeding window',
  duePruning: 'Pruning window',
  // The season calendar's pruning entry for this month says "don't". Same field,
  // opposite heading — "Pruning window" above "no cutting of any kind" reads as a
  // rendering fault, not as advice.
  duePruningHold: 'Do not prune now',
  dueStopFeeding: 'Stop feeding',

  /**
   * Controlled vocabulary.
   *
   * The content model stores enum slugs (`free-draining`, `red-spider-mite`) and
   * the app used to print them with the hyphens swapped for spaces. That is
   * English leaking through the language layer.
   *
   * Anything missing here still falls back to the de-slugged form, so new
   * content degrades to readable English rather than to a crash.
   */
  term: {
    // habit & category
    shrub: 'Shrub',
    vine: 'Climber',
    perennial: 'Perennial',
    climber: 'Climber',
    flowering: 'Flowering',
    succulent: 'Succulent',
    // light & soil
    'full-sun': 'Full sun',
    'part-shade': 'Partial shade',
    'free-draining': 'Free-draining',
    cocopeat: 'Cocopeat',
    compost: 'Compost',
    'garden-soil': 'Garden soil',
    'river-sand': 'River sand',
    vermicompost: 'Vermicompost',
    'farmyard-manure': 'Farmyard manure',
    'leaf-mould': 'Leaf mould',
    'brick-pieces': 'Crushed brick',
    perlite: 'Perlite',
    // Cinder is coal clinker, not volcanic rock, whatever the packet says. The
    // label says "washed" because using it unwashed defeats the point.
    cinder: 'Washed cinder',
    pumice: 'Pumice',
    'coarse-sand': 'Coarse washed sand',
    'aged-cow-dung': 'Well-rotted cow dung',
    'bone-meal': 'Bone meal',
    'neem-cake': 'Neem cake',
    // moisture
    'evenly-moist': 'Likes even moisture',
    'dry-between': 'Let it dry between waterings',
    // ratings
    high: 'High',
    moderate: 'Moderate',
    low: 'Low',
    good: 'Good',
    'needs-protection': 'Needs protection',
    // bloom
    'current-season-growth': "this season's growth",
    'previous-season-wood': 'last season’s wood',
    flowers: 'Flowers',
    // pruning
    'hard-prune': 'Hard prune',
    'maintenance-prune': 'Maintenance prune',
    deadheading: 'Deadheading',
    training: 'Training & shaping',
    // purposes
    'bloom-induction': 'To bring on flowers',
    'vegetative-growth': 'To build growth',
    recovery: 'To recover',
    health: 'For plant health',
    shape: 'For shape',
    // frequencies
    annual: 'Once a year',
    biennial: 'Every second year',
    continuous: 'Throughout the season',
    'as-needed': 'Whenever it is needed',
    monthly: 'Monthly',
    fortnightly: 'Every two weeks',
    // feeding
    balanced: 'Balanced feed',
    'high-p': 'Phosphorus-led feed',
    'high-n': 'Nitrogen-led feed',
    'widely-available': 'Easy to find in India',
    limited: 'Harder to find in India',
    // skip conditions
    'heat-stressed': 'the plant is heat-stressed',
    'newly-repotted': 'it was recently repotted',
    dormant: 'it is dormant or leafless',
    monsoon: 'it is the monsoon',
    // induction levers
    'water-reduction': 'Controlled drying',
    'water-stress': 'Controlled drying',
    'nitrogen-reduction': 'Cutting back nitrogen',
    'phosphorus-feeding': 'Feeding phosphorus',
    'phosphorus-feed': 'Feeding phosphorus',
    'potassium-feed': 'Feeding potassium',
    'root-restriction': 'Keeping it pot-bound',
    'leaf-thinning': 'Thinning the leaves',
    pruning: 'Pruning',
    'hard-pruning': 'The annual hard prune',
    // evidence
    established: 'Well established',
    'commonly-practised': 'Widely practised',
    anecdotal: 'Gardeners’ practice',
    // propagation
    division: 'Division',
    layering: 'Layering',
    'semi-hardwood-cutting': 'Semi-hardwood cutting',
    'tissue-culture': 'Tissue culture',
    seed: 'From seed',
    grafting: 'Grafting',
    'stem-cutting': 'Stem cutting',
    // availability of a variety in Indian nurseries — not of an input
    common: 'Sold everywhere',
    regional: 'Sold in some places',
    rare: 'Hard to find',
    // feeding bias
    'high-k': 'Potassium-led feed',
    'low-n': 'Low-nitrogen feed',
    // phases
    'active-growth': 'Growing',
    'semi-dormant': 'Slowing down',
    'stress-survival': 'Surviving, not growing',
    // additional problem types
    environmental: 'Growing conditions',
    'root-rot': 'Root rot',
    // pests & problems
    'bud-worm': 'Bud worm',
    'red-spider-mite': 'Red spider mite',
    'blossom-midge': 'Blossom midge',
    'leaf-blight': 'Leaf blight',
    'crown-rot': 'Crown rot',
    'fungal-disease': 'Fungal disease',
    dieback: 'Dieback',
    wilt: 'Wilt',
    aphids: 'Aphids',
    thrips: 'Thrips',
    mealybug: 'Mealybug',
    whitefly: 'Whitefly',
    caterpillar: 'Caterpillars',
    pest: 'Pest',
    disease: 'Disease',
    deficiency: 'Deficiency',
    cultural: 'Growing conditions',
    organic: 'Organic',
    chemical: 'Chemical',
    // difficulty
    challenging: 'Challenging',
    easy: 'Easy',
  } as Record<string, string>,

  // ---- Discover ---------------------------------------------------------
  catalogue: 'Plant catalogue',
  catalogueBody: 'Every plant here is written for Indian container growing.',
  addedToGarden: 'Added to your garden',
  alreadyAdded: 'Already in your garden',
  addNamed: (name: string) => `Add ${name}`,
  inGarden: 'In your garden',

  // ---- Misc chrome ------------------------------------------------------
  /** Shown under every plant drawing. The app does not claim to have a photo of
   *  the user's plant, and an unlabelled illustration would imply it does. */
  illustration: 'Illustration',
  atAGlance: 'At a glance',
  openGuide: 'Full care guide',
  notRecordedGroup: 'Not recorded yet',
  notRecordedBody: 'These are not in this plant’s record yet, so the app is not guessing at them.',
  seasonAhead: 'Coming up',
  nothingDueGardenBody: (n: number) =>
    n === 1 ? 'Your plant needs nothing today.' : `None of your ${n} plants needs anything today.`,

  // ---- Shop -------------------------------------------------------------
  shop: 'Shop',
  shopBody: 'Exclusive plants and tools for pots and terraces.',
  shopPlants: 'Exclusive plants',
  shopTools: 'Gardening tools',
  shopSample: 'Sample',
  shopSampleTitle: 'Sample products',
  shopSampleBody: 'These show how the shop will look. None of them is for sale yet.',
  shopPriceUnset: 'Price not set',
  shopCareGuide: 'Care guide',
  shopNotOpen: 'Ordering is not open yet',

  // ---- Settings ---------------------------------------------------------
  language: 'Language',
  about: 'About',
  aboutBody:
    'Care guidance for Indian home and rooftop gardeners, written for containers, balconies and terraces.',
  fallbackNote: 'Shown in English — translation in progress.',
  /** Coverage badge in the language list. Honest about what is not yet done. */
  langComplete: 'Complete',
  langDraft: 'Awaiting review',
  langPartial: (percent: number) => `${percent}% translated`,

  // ---- Compost ----------------------------------------------------------
  // Labels only. The recipes themselves are content and live in
  // src/content/compost.ts.
  compost: {
    title: 'Make your own compost',
    subtitle: 'Turn kitchen and garden waste into plant food',
    entryBody: (n: number) => `${n} illustrated recipes, from leaf compost to panchagavya`,
    have: 'What do you have at home?',
    haveAll: 'Show all',
    haveLeaves: 'Dry leaves',
    haveScraps: 'Kitchen peels',
    haveDung: 'Cow dung',
    haveQuick: 'Need it fast',
    composts: 'Compost for your soil',
    liquids: 'Liquid feeds',
    compostsNote: 'Mixed into the pot. Slow and gentle.',
    liquidsNote: 'Thinned with water. Fast, so measure carefully.',
    ready: 'Ready in',
    effort: 'Work',
    smell: 'Smell',
    effortLevel: { easy: 'Easy', some: 'A few minutes a week', daily: 'A little every day' },
    smellLevel: { none: 'None', mild: 'Mild', strong: 'Strong' },
    days: (min: number, max: number) => (min === max ? `${min} days` : `${min}–${max} days`),
    months: (min: number, max: number) => (min === max ? `${min} months` : `${min}–${max} months`),
    batch: 'How much do you want to make?',
    needs: 'What you need',
    orElse: 'Hard to find?',
    steps: 'Make it',
    stepOf: (n: number, total: number) => `Step ${n} of ${total}`,
    day: (n: number) => `Day ${n}`,
    dayRange: (from: number, to: number) => `Day ${from} to ${to}`,
    why: 'Why?',
    next: 'Next step',
    previous: 'Previous step',
    seeReady: 'All done. Start again',
    isReady: 'Is it ready?',
    use: 'How to use it',
    feed: 'feed',
    water: 'water',
    compostParts: (n: number) => (n === 1 ? '1 part compost' : `${n} parts compost`),
    mixParts: (n: number) => (n === 1 ? '1 part potting mix' : `${n} parts potting mix`),
    often: 'How often',
    keeps: 'Storage',
    problems: 'If something looks wrong',
    keepOut: 'Never put these in',
    summer: 'In summer',
    monsoon: 'In the monsoon',
    careful: 'Be careful',
    unit: {
      g: (n: string) => `${n} g`,
      kg: (n: string) => `${n} kg`,
      ml: (n: string) => `${n} ml`,
      l: (n: string) => `${n} L`,
      count: (n: string) => n,
      bucket: (n: string) => (n === '1' || n === '½' ? `${n} bucket` : `${n} buckets`),
      handful: (n: string) => (n === '1' ? `${n} handful` : `${n} handfuls`),
    },
  },
};
// No `as const`. Widening to string / string[] is deliberate: every other locale
// is typed as a deep-partial of this shape, and a readonly tuple of literals is
// not something a translation can satisfy.

export default en;
