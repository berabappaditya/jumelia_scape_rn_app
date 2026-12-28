import type { Translation } from '../types';
import { num } from '../num';

/**
 * Bengali — বাংলা.
 *
 * ⚠️ **Status: draft, not reviewed.** Every string below is translated, which is
 * a real change from the previous build where roughly a dozen keys sat as
 * English placeholders and the rest were partial. But it was written by an
 * assistant, and the project's own rule is that machine translation may draft
 * and may never publish. It stays `draft` in the registry until a Bengali
 * speaker who gardens has read it, and Settings says so to the user.
 *
 * Three things a reviewer should look at first, because they are where this kind
 * of translation goes wrong:
 *
 *  1. **Pest and disease names.** These have regional common names and the
 *     "correct" one differs between West Bengal and Bangladesh. Where no common
 *     name is settled, the entries below describe rather than name.
 *  2. **Register.** The app addresses the reader as আপনি throughout — polite,
 *     not familiar. A gardening app that speaks down to an older gardener is
 *     worse than one in English.
 *  3. **The ritu names.** Bengali has its own ষড়ঋতু tradition using exactly
 *     these six seasons, so these are the established Bengali names rather than
 *     transliterations invented here.
 *
 * Numerals go through `num(n, 'bn')` into Bengali digits, inside the sentence
 * functions — never concatenated, because Bengali does not place the pieces in
 * English order.
 */
export const bn: Translation = {
  appName: 'জুমেলিয়া স্কেপ',
  preview: 'প্রাথমিক সংস্করণ। গাছের তথ্য এখনও যাচাই করা হচ্ছে।',

  // ---- Navigation -------------------------------------------------------
  navGarden: 'আমার বাগান',
  navSeason: 'ঋতু',
  navDiscover: 'খুঁজুন',
  navSettings: 'সেটিংস',

  // This is the back button's screen-reader label. It was left in English for
  // months on the reasoning that a wrong a11y label is worse than an obvious
  // gap — true, but the result was a Bengali screen announcing "Back".
  back: 'পিছনে যান',
  tabNow: 'এখন',
  tabSeason: 'ঋতু',
  tabGuide: 'নির্দেশিকা',

  // ---- Garden -----------------------------------------------------------
  gardenEmpty: 'এখনও কোনও গাছ নেই',
  gardenEmptyBody: 'একটি গাছ যোগ করুন, সঙ্গে সঙ্গে যত্নের পরামর্শ পাবেন।',
  addPlant: 'গাছ যোগ করুন',
  plantCount: (n: number) => `${num(n, 'bn')}টি গাছ`,
  inYourGarden: 'আপনার বাগানে',

  // ---- Now --------------------------------------------------------------
  nothingDue: 'আজ কিছু করার নেই',
  nothingDueBody: 'গাছটি ভালো আছে। কিছু বদলালে আবার দেখুন।',
  currently: 'এই মুহূর্তে',
  dimWater: 'জল',
  dimLight: 'আলো',
  dimFeed: 'সার',
  dimPrune: 'ছাঁটাই',
  dimRepot: 'টব বদল',
  notKnownYet: 'এখনও লেখা হয়নি',
  why: 'কেন?',

  // ---- Season -----------------------------------------------------------
  seasonNow: (name: string) => `এখন ${name}`,
  thisSeason: 'এই ঋতুতে',
  seasonNoEntry: 'এই ঋতুতে এই গাছের যত্নে কোনও পরিবর্তন নেই।',
  watchFor: 'নজর রাখুন',
  phase: 'অবস্থা',
  monthNames: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই',
    'অগাস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
  phaseNames: {
    'active-growth': 'বাড়ছে',
    flowering: 'ফুল ফুটছে',
    fruiting: 'ফল ধরছে',
    'semi-dormant': 'বিশ্রামে',
    dormant: 'সুপ্ত',
    'stress-survival': 'কষ্টে আছে',
  },

  // ---- Weather ----------------------------------------------------------
  weather: 'আবহাওয়া',
  weatherFeelsLike: 'অনুভূত হচ্ছে',
  weatherHumidity: 'আর্দ্রতা',
  weatherRainToday: 'আজকের বৃষ্টি',
  weatherWind: 'বাতাস',
  weatherHigh: 'সর্বোচ্চ',
  weatherLow: 'সর্বনিম্ন',
  weatherUnavailable: 'এখন আবহাওয়ার তথ্য পাওয়া যাচ্ছে না',
  weatherOffline: 'সংযোগ নেই — শেষ পাওয়া তথ্য দেখানো হচ্ছে',
  weatherEnable: 'এলাকার আবহাওয়া দেখুন',
  weatherEnableBody:
    'এখনকার আবহাওয়া আনতে একবার আপনার অবস্থান ব্যবহার করা হবে। কিছুই সংরক্ষণ করা হয় না, আর যত্নের পরামর্শ এতে বদলায় না।',
  weatherTemp: (c: number) => `${num(c, 'bn')}°`,
  weatherPercent: (n: number) => `${num(n, 'bn')}%`,
  weatherMm: (mm: number) => `${num(mm, 'bn')} মিমি`,
  weatherKmh: (k: number) => `${num(k, 'bn')} কিমি/ঘণ্টা`,
  weatherUpdated: (time: string) => `${time}-এ পাওয়া`,
  weatherCodes: {
    clear: 'পরিষ্কার আকাশ',
    mainlyClear: 'বেশিরভাগ পরিষ্কার',
    partlyCloudy: 'আংশিক মেঘলা',
    overcast: 'মেঘে ঢাকা',
    fog: 'কুয়াশা',
    drizzle: 'গুঁড়ি গুঁড়ি বৃষ্টি',
    freezingDrizzle: 'জমাট গুঁড়ি বৃষ্টি',
    rainLight: 'হালকা বৃষ্টি',
    rain: 'বৃষ্টি',
    rainHeavy: 'ভারী বৃষ্টি',
    freezingRain: 'জমাট বৃষ্টি',
    snow: 'তুষারপাত',
    showers: 'বৃষ্টির ঝাপটা',
    showersHeavy: 'ভারী বৃষ্টির ঝাপটা',
    snowShowers: 'তুষারের ঝাপটা',
    thunderstorm: 'বজ্রঝড়',
    thunderstormHail: 'শিলাবৃষ্টি সহ বজ্রঝড়',
    unknown: 'অজানা',
  },

  // ---- Location ---------------------------------------------------------
  location: 'অবস্থান',
  locationNotSet: 'ঠিক করা হয়নি',
  locationAllow: 'অবস্থান ব্যবহারের অনুমতি দিন',
  locationDenied: 'অবস্থান বন্ধ আছে',
  locationDeniedBody:
    'এটি ছাড়াও অ্যাপ ঠিক একইভাবে কাজ করে — শুধু এখনকার আবহাওয়া দেখা যাবে না। ফোনের সেটিংস থেকে চালু করতে পারেন।',
  locationFinding: 'আপনার অবস্থান খোঁজা হচ্ছে…',
  locationClear: 'আমার অবস্থান মুছে দিন',
  locationPrivacy:
    'ফোন থেকে বেরোনোর আগে আপনার অবস্থান প্রায় ১০ কিলোমিটার মোটা করে নেওয়া হয়, শুধু আবহাওয়া আনতে ব্যবহার হয়, আর কখনও সংরক্ষণ করা হয় না।',

  // ---- Picture guide ----------------------------------------------------
  picTitle: 'ছবিতে নির্দেশিকা',
  picIntro: 'একটা ছবি, একবারে একটা কাজ। প্রথম কার্ড থেকে শুরু করুন।',
  picStartHere: 'এখান থেকে শুরু',
  picSteps: (n: number) => `${num(n, 'bn')}টি ধাপ`,
  picStepOf: (n: number, total: number) => `${num(total, 'bn')}টির মধ্যে ${num(n, 'bn')} নম্বর ধাপ`,
  picBack: 'আগেরটা',
  picNext: 'পরেরটা',
  picDone: 'হয়ে গেছে',
  picClose: 'বন্ধ করুন',
  picAvoid: 'সাবধান',
  // Units on the drawings, keyed by the shorthand the scenes use.
  picUnit: { cm: 'সেমি', mm: 'মিমি', g: 'গ্রাম', kg: 'কেজি', L: 'লিটার', s: 'সেকেন্ড', tsp: 'চা চামচ', tbsp: 'টেবিল চামচ' },
  picProblemTitle: 'কী দেখছেন?',
  picProblemIntro: 'যে ছবিটা আপনার গাছের মতো, সেটায় চাপ দিন।',
  picMeans: 'এর মানে কী',
  picDoNow: 'এখনই যা করবেন',
  picYearTitle: 'এক কার্ডে সারা বছর',
  picYearFlowers: 'ফুল',
  picYearFeed: 'সার',
  picYearCut: 'মূল ছাঁটাই',
  picYearRepot: 'টব বদল',
  picYearNow: (month: string) => `এখন ${month}`,
  picFullGuide: 'পুরো লেখা নির্দেশিকা পড়ুন',
  picFullGuideHide: 'লেখা নির্দেশিকা বন্ধ করুন',

  // ---- Guide: stages ----------------------------------------------------
  stageStart: 'লাগানোর আগে',
  stageStartIntro:
    'গাছ বাড়িতে আনার দিনই এগুলো ক্রম মেনে পড়ুন। টবের বেশিরভাগ গাছ এই প্রথম এক ঘণ্টাতেই বিগড়ে যায়, শুধু ধরা পড়ে কয়েক মাস পরে।',
  stageDaily: 'রোজকার যত্ন',
  stageDailyIntro: 'যে অল্প কয়েকটা কাজ বারবার করে যেতে হবে, যতদিন গাছটা আছে।',
  stageGrow: 'গাছ বড় হওয়ার সঙ্গে সঙ্গে',
  stageGrowIntro:
    'ছাঁটাই, বড় টবে সরানো, আর ফুল ফোটানো। গাছ থিতু হয়ে গেলে এখানে আসুন।',
  stageTrouble: 'কিছু গোলমাল দেখলে',
  stageTroubleIntro:
    'কিছু প্রয়োগ করার আগে বুঝে নিন চারটের মধ্যে কোনটা। ভুল আন্দাজে কয়েক সপ্তাহ নষ্ট।',
  stageMore: 'আরও এগোতে',
  stageMoreIntro: 'জানা ভালো, তবে এখানকার কিছুই জরুরি নয়।',
  stageSections: (n: number) => `${num(n, 'bn')}টি অংশ`,

  // ---- Guide: section titles -------------------------------------------
  guideVarieties: 'আপনার কোনটি?',
  guideMix: 'মাটির মিশ্রণ তৈরি করুন',
  guideSetup: 'টবে গাছ বসানো',
  guideLight: 'কোথায় রাখবেন',
  guideWatering: 'জল দেওয়া',
  guideFeeding: 'সার',
  guideRoutine: 'ছোট নিয়মিত কাজ',
  guidePruning: 'ছাঁটাই',
  guideRepotting: 'টব বদলানো',
  guideFlowering: 'ফুল ফোটাতে',
  guideCaudex: 'কাণ্ড মোটা করা',
  guidePests: 'পোকামাকড়',
  guideDiseases: 'এই গাছের রোগ',
  guideCommonDiseases: 'সব টবের গাছের সাধারণ রোগ',
  guideDeficiency: 'পাতা দেখে বোঝা',
  guideOtherProblems: 'অন্যান্য সমস্যা',
  guidePropagation: 'নতুন চারা তৈরি',
  guideTerms: 'চেনা নাম',
  guideAbout: 'গাছটি সম্পর্কে',
  guideNothing: 'এই গাছের জন্য এখনও কিছু লেখা হয়নি।',
  guideContents: 'এই নির্দেশিকায়',

  // ---- Guide: repotting -------------------------------------------------
  repotWhy: 'কেন দরকার',
  repotThisPlant: 'এই গাছের ক্ষেত্রে',
  repotHowOften: 'কত দিন অন্তর',
  repotBestMonths: 'সেরা মাস',
  repotSigns: 'সময় হয়েছে বোঝার লক্ষণ',
  repotWhenGeneral: 'সময় বেছে নেওয়া',
  repotPotSize: 'টবের মাপ কত',
  repotSteps: 'কীভাবে করবেন',
  repotAfter: 'পরের কয়েক সপ্তাহ',
  repotMistakes: 'যেখানে ভুল হয়',
  repotEveryMonths: (months: number) =>
    months === 12
      ? 'বছরে মোটামুটি একবার'
      : months % 12 === 0
        ? `মোটামুটি প্রতি ${num(months / 12, 'bn')} বছরে`
        : `মোটামুটি প্রতি ${num(months, 'bn')} মাসে`,
  repotMethodNote: 'নিচের পদ্ধতিটি টবের যে কোনও গাছের জন্য একই।',

  // ---- Guide: diseases --------------------------------------------------
  diseaseTriage: 'কোনটা?',
  diseaseTriageThen: 'তাহলে',
  diseaseLadder: 'কিছু স্প্রে করার আগে',
  diseaseWhatYouSee: 'যা দেখবেন',
  diseaseWhy: 'কেন হয়',
  diseaseWorstWhen: 'সবচেয়ে বেশি কখন',
  diseasePrevent: 'যাতে আর না ফেরে',
  diseaseSharedNote:
    'এগুলো শুধু এই গাছের নয়, টবে জন্মানো যে কোনও গাছেরই হয়। আপনার গাছের নিজস্ব সমস্যা উপরের অংশগুলিতে আছে।',
  spraySafetyTitle: 'নিরাপদে স্প্রে করা',

  // ---- Guide: labels ----------------------------------------------------
  beforeYouStart: 'শুরুর আগে',
  howToPlant: 'কীভাবে লাগাবেন',
  potSize: 'টবের মাপ',
  theMix: 'মিশ্রণ',
  mixAdditives: 'মিশ্রণে যা মেশাবেন',
  soilPh: 'মাটির pH',
  containerChoice: 'টব',
  refreshEvery: 'মাটি বদলান',
  whenToWater: 'কখন জল দেবেন',
  howToWater: 'কীভাবে জল দেবেন',
  howOften: 'কত ঘন ঘন',
  signsTooMuch: 'বেশি জলের লক্ষণ',
  signsTooLittle: 'কম জলের লক্ষণ',
  beCareful: 'সাবধান',
  placement: 'কোথায় রাখবেন',
  seasonalProtection: 'সারা বছর',
  feedingPrinciple: 'মূল কথা',
  organicFeeds: 'জৈব সার',
  chemicalFeeds: 'অন্যান্য সার',
  doNotUse: 'যা দেবেন না',
  overFeeding: 'বেশি সারের লক্ষণ',
  skipFeedWhen: 'যখন সার দেবেন না',
  applicationRate: 'কতটা',
  applicationMethod: 'কীভাবে দেবেন',
  safetyLabel: 'সাবধানতা',
  availability: 'কোথায় পাবেন',
  feedEvery: (days: number) => (days === 1 ? 'প্রতিদিন' : `প্রতি ${num(days, 'bn')} দিনে`),
  toolsAndHygiene: 'যন্ত্র ও পরিচ্ছন্নতা',
  aftercare: 'তারপর',
  howMuchToCut: 'কতটা কাটবেন',
  cutPercent: (min: number, max: number) =>
    min === max
      ? `গাছের প্রায় ${num(min, 'bn')} শতাংশ`
      : `গাছের প্রায় ${num(min, 'bn')}–${num(max, 'bn')} শতাংশ`,
  whyItWorks: 'কেন কাজ করে',
  howHard: 'কতটা',
  theRisk: 'ঝুঁকি',
  whenToDoIt: 'কখন',
  whyNotFlowering: 'ফুল ফুটছে না কেন?',
  caudexWhatMakesIt: 'কোন গাছে কাণ্ড মোটা হয়',
  caudexWhen: 'কখন করবেন',
  caudexMistakes: 'যা ভুল হয়',
  youWillSee: 'যা দেখবেন',
  whatToDo: 'কী করবেন',
  afterFlowering: 'ফুল শেষ হলে',
  whenItStrikes: 'কখন হয়',
  worstMonths: 'সবচেয়ে খারাপ মাস',
  treatCultural: 'প্রথমে — পরিবেশ বদলান',
  treatOrganic: 'তারপর — জৈব উপায়',
  treatChemical: 'শেষ উপায় — রাসায়নিক',
  likelyCauses: 'সম্ভাব্য কারণ',
  whatToTake: 'কী নেবেন',
  rootingMedium: 'শিকড় গজানোর মাটি',
  daysToRoot: 'শিকড় গজাতে সময়',
  daysRange: (min: number, max: number) => `${num(min, 'bn')}–${num(max, 'bn')} দিন`,
  whatGoesWrong: 'সাধারণত যা ভুল হয়',
  worthKnowing: 'জেনে রাখুন',
  frequencyLabel: 'কত ঘন ঘন',
  howLabel: 'কীভাবে',
  meansLabel: 'মানে',
  sevCritical: 'খুব জরুরি',
  sevImportant: 'জরুরি',
  matureSize: 'কত বড় হয়',
  toxicityLabel: 'সাবধানতা',
  sunHours: (h: number) => `দিনে ${num(h, 'bn')} ঘণ্টা সরাসরি রোদ`,
  firstBloom: 'প্রথম ফুল',
  monthsRange: (min: number, max: number) => `${num(min, 'bn')}–${num(max, 'bn')} মাস`,
  substitutesLabel: 'বা ব্যবহার করুন',
  guideDepth: (n: number, total: number) =>
    `${num(total, 'bn')}টির মধ্যে ${num(n, 'bn')}টি অংশ`,

  // ---- Provenance & confidence -----------------------------------------
  tierA: 'বিশ্ববিদ্যালয়ের সূত্র',
  tierB: 'উদ্যানপালন সংস্থা',
  tierC: 'অযাচাই করা সূত্র',
  tierNone: 'এখনও সূত্র নেই',
  confHigh: 'আপনার পরিবেশের জন্য',
  confMedium: 'ঋতু অনুযায়ী সাজানো',
  confLow: 'সাধারণ পরামর্শ',

  // ---- Ritu -------------------------------------------------------------
  rituNames: {
    vasant: 'বসন্ত',
    grishma: 'গ্রীষ্ম',
    varsha: 'বর্ষা',
    sharad: 'শরৎ',
    hemant: 'হেমন্ত',
    shishir: 'শীত',
  },

  // ---- Labels -----------------------------------------------------------
  difficulty: 'কতটা কঠিন',
  growthHabit: 'ধরন',
  family: 'গোত্র',
  native: 'আদি অঞ্চল',
  lifespan: 'আয়ু',
  drainage: 'জল নিকাশ',
  avoid: 'যা এড়িয়ে চলুন',
  symptoms: 'লক্ষণ',
  causes: 'কারণ',
  treatment: 'কী করবেন',
  prevention: 'প্রতিরোধ',
  method: 'পদ্ধতি',
  bestMonths: 'উপযুক্ত মাস',
  steps: 'ধাপ',
  technique: 'কোথায় কাটবেন',
  doNotPrune: 'যে মাসে ছাঁটবেন না',
  bloomsOn: 'ফুল ধরে',
  bloomSeason: 'ফুলের মাস',
  years: 'বছর',
  litres: 'লিটার',

  // ---- Engine values ----------------------------------------------------
  waterEvery: (days: number) => (days === 1 ? 'প্রতিদিন' : `প্রতি ${num(days, 'bn')} দিনে`),
  lightNeed: (requirement: string, hours?: number) =>
    hours ? `${requirement} · দিনে ${num(hours, 'bn')} ঘণ্টা সরাসরি রোদ` : requirement,
  indoorRuledOut: 'ঘরের ভিতরে ভালো হবে না',
  feedNow: 'এই মাসে সার দিন',
  feedStop: 'এখন সার দেবেন না',
  feedNotThisMonth: 'এই মাসে সার দেওয়ার সময় নয়',
  feedNextMonths: (months: string) => `সার দেওয়ার মাস ${months}`,
  pruneBlocked: 'এই মাসে ছাঁটবেন না',
  repotEvery: (months: number) => `আনুমানিক প্রতি ${num(months, 'bn')} মাসে`,
  dueFeeding: 'সার দেওয়ার সময়',
  duePruning: 'ছাঁটাইয়ের সময়',
  duePruningHold: 'এখন ছাঁটাই করবেন না',
  dueStopFeeding: 'সার বন্ধ করুন',

  // ---- Controlled vocabulary --------------------------------------------
  // 🔍 The pest names in particular need a native reviewer — several have
  // regional common names and one of these is a description rather than a name.
  term: {
    shrub: 'গুল্ম',
    vine: 'লতা',
    perennial: 'বহুবর্ষজীবী',
    climber: 'লতানো',
    flowering: 'ফুলের গাছ',
    succulent: 'রসালো গাছ',
    'full-sun': 'পূর্ণ রোদ',
    'part-shade': 'আংশিক ছায়া',
    'free-draining': 'জল জমে না এমন',
    cocopeat: 'কোকোপিট',
    compost: 'কম্পোস্ট',
    'garden-soil': 'বাগানের মাটি',
    'river-sand': 'নদীর বালি',
    vermicompost: 'কেঁচো সার',
    'farmyard-manure': 'গোবর সার',
    'leaf-mould': 'পাতা পচা সার',
    'brick-pieces': 'ইটের টুকরো',
    perlite: 'পার্লাইট',
    'evenly-moist': 'সমান ভেজা মাটি পছন্দ',
    'dry-between': 'জল দেওয়ার মাঝে শুকোতে দিন',
    high: 'বেশি',
    moderate: 'মাঝারি',
    low: 'কম',
    good: 'ভালো',
    'needs-protection': 'আড়াল দরকার',
    'current-season-growth': 'এই মরসুমের নতুন ডালে',
    'previous-season-wood': 'গত মরসুমের ডালে',
    flowers: 'ফুল',
    'hard-prune': 'ভারী ছাঁটাই',
    'maintenance-prune': 'হালকা ছাঁটাই',
    deadheading: 'শুকনো ফুল তোলা',
    training: 'ডাল বাঁধা ও আকার দেওয়া',
    'bloom-induction': 'ফুল আনতে',
    'vegetative-growth': 'বাড় বাড়াতে',
    recovery: 'সেরে উঠতে',
    health: 'গাছের স্বাস্থ্যের জন্য',
    shape: 'আকারের জন্য',
    annual: 'বছরে একবার',
    biennial: 'দুই বছরে একবার',
    continuous: 'সারা মরসুম ধরে',
    'as-needed': 'যখন দরকার',
    monthly: 'মাসে একবার',
    fortnightly: 'দুই সপ্তাহে একবার',
    balanced: 'সমান মাত্রার সার',
    'high-p': 'ফসফরাস-প্রধান সার',
    'high-n': 'নাইট্রোজেন-প্রধান সার',
    'widely-available': 'ভারতে সহজে পাওয়া যায়',
    limited: 'ভারতে সহজে পাওয়া যায় না',
    'heat-stressed': 'গাছ গরমে কষ্ট পাচ্ছে',
    'newly-repotted': 'সদ্য টব বদল হয়েছে',
    dormant: 'গাছ সুপ্ত বা পাতাহীন',
    monsoon: 'বর্ষাকাল',
    'water-reduction': 'নিয়ন্ত্রিত শুকনো রাখা',
    'nitrogen-reduction': 'নাইট্রোজেন কমানো',
    'phosphorus-feeding': 'ফসফরাস দেওয়া',
    'root-restriction': 'ছোট টবে রাখা',
    'leaf-thinning': 'পাতা পাতলা করা',
    pruning: 'ছাঁটাই',
    'hard-pruning': 'বার্ষিক ভারী ছাঁটাই',
    established: 'সুপ্রতিষ্ঠিত',
    'commonly-practised': 'বহুল প্রচলিত',
    anecdotal: 'বাগানিদের অভিজ্ঞতা',
    division: 'গোড়া ভাগ',
    layering: 'দাবা কলম',
    'semi-hardwood-cutting': 'আধা-শক্ত ডালের কলম',
    'tissue-culture': 'টিস্যু কালচার',
    'bud-worm': 'কুঁড়ির পোকা',
    'red-spider-mite': 'লাল মাকড়',
    'blossom-midge': 'ফুলের মাছি',
    'leaf-blight': 'পাতা পোড়া রোগ',
    'crown-rot': 'গোড়া পচা রোগ',
    'fungal-disease': 'ছত্রাক রোগ',
    dieback: 'ডগা শুকিয়ে যাওয়া',
    wilt: 'ঢলে পড়া রোগ',
    aphids: 'জাব পোকা',
    thrips: 'থ্রিপস পোকা',
    mealybug: 'ছাতরা পোকা',
    whitefly: 'সাদা মাছি',
    caterpillar: 'শুঁয়োপোকা',
    pest: 'পোকা',
    disease: 'রোগ',
    deficiency: 'পুষ্টির অভাব',
    cultural: 'পরিচর্যার সমস্যা',
    organic: 'জৈব',
    chemical: 'রাসায়নিক',
    challenging: 'কঠিন',
    easy: 'সহজ',
    // ---- added 2026-08-19 with the adenium record ----
    // ঘেঁষ is the word a Kolkata reader will use at a coal or hardware merchant.
    // "Washed" is part of the label because using it unwashed defeats the point.
    cinder: 'ধোয়া ঘেঁষ',
    pumice: 'পিউমিস পাথর',
    'coarse-sand': 'মোটা ধোয়া বালি',
    'aged-cow-dung': 'পচা গোবর',
    'bone-meal': 'হাড়ের গুঁড়ো',
    'neem-cake': 'নিম খোল',
    'water-stress': 'জল কমিয়ে শুকনো রাখা',
    'phosphorus-feed': 'ফসফরাস সার',
    'potassium-feed': 'পটাশ সার',
    seed: 'বীজ থেকে',
    grafting: 'কলম বাঁধা',
    'stem-cutting': 'ডালের কলম',
    common: 'সব জায়গায় পাওয়া যায়',
    regional: 'কিছু জায়গায় পাওয়া যায়',
    rare: 'সহজে পাওয়া যায় না',
    'high-k': 'পটাশ-প্রধান সার',
    'low-n': 'কম নাইট্রোজেনের সার',
    'active-growth': 'বাড় বাড়ছে',
    'semi-dormant': 'ঝিমিয়ে পড়ছে',
    'stress-survival': 'টিকে থাকছে, বাড়ছে না',
    environmental: 'পরিবেশের সমস্যা',
    'root-rot': 'শিকড় পচা রোগ',
  },

  // ---- Discover ---------------------------------------------------------
  catalogue: 'গাছের তালিকা',
  catalogueBody: 'এখানকার প্রতিটি গাছ ভারতীয় টবে চাষের জন্য লেখা।',
  addedToGarden: 'বাগানে যোগ হয়েছে',
  alreadyAdded: 'ইতিমধ্যেই আপনার বাগানে আছে',
  addNamed: (name: string) => `${name} যোগ করুন`,
  inGarden: 'আপনার বাগানে',

  // ---- Misc chrome ------------------------------------------------------
  illustration: 'আঁকা ছবি',
  atAGlance: 'এক নজরে',
  openGuide: 'সম্পূর্ণ নির্দেশিকা',
  notRecordedGroup: 'এখনও লেখা হয়নি',
  notRecordedBody: 'এই গাছের তথ্যে এগুলি এখনও নেই, তাই অনুমান করা হচ্ছে না।',
  seasonAhead: 'সামনে যা আসছে',
  nothingDueGardenBody: (n: number) =>
    n === 1
      ? 'আপনার গাছটির আজ কিছু লাগবে না।'
      : `আপনার ${num(n, 'bn')}টি গাছের কোনওটিরই আজ কিছু লাগবে না।`,

  // ---- Shop -------------------------------------------------------------
  shop: 'দোকান',
  shopBody: 'টব ও ছাদবাগানের জন্য বিশেষ গাছ ও সরঞ্জাম।',
  shopPlants: 'বিশেষ গাছ',
  shopTools: 'বাগানের সরঞ্জাম',
  shopSample: 'নমুনা',
  shopSampleTitle: 'নমুনা পণ্য',
  shopSampleBody: 'দোকানটি কেমন হবে, তা দেখানোর জন্য। এগুলি এখনও বিক্রির জন্য নয়।',
  shopPriceUnset: 'দাম ঠিক হয়নি',
  shopCareGuide: 'যত্নের নির্দেশিকা',
  shopNotOpen: 'অর্ডার নেওয়া এখনও শুরু হয়নি',

  // ---- Settings ---------------------------------------------------------
  language: 'ভাষা',
  about: 'পরিচিতি',
  aboutBody:
    'ভারতীয় বাড়ি ও ছাদের বাগানের জন্য যত্নের পরামর্শ — টব, বারান্দা ও ছাদের কথা মাথায় রেখে লেখা।',
  fallbackNote: 'ইংরেজিতে দেখানো হচ্ছে — অনুবাদ চলছে।',
  langComplete: 'সম্পূর্ণ',
  langDraft: 'যাচাইয়ের অপেক্ষায়',
  langPartial: (percent: number) => `${num(percent, 'bn')}% অনুবাদ হয়েছে`,

  // ---- Compost ----------------------------------------------------------
  compost: {
    title: 'নিজেই সার বানান',
    subtitle: 'রান্নাঘর আর বাগানের বর্জ্য থেকে গাছের খাবার',
    entryBody: (n: number) => `ছবিসহ ${num(n, 'bn')}টি পদ্ধতি, পাতা পচা সার থেকে পঞ্চগব্য`,
    have: 'বাড়িতে কী আছে?',
    haveAll: 'সব দেখুন',
    haveLeaves: 'শুকনো পাতা',
    haveScraps: 'সবজির খোসা',
    haveDung: 'গোবর',
    haveQuick: 'তাড়াতাড়ি চাই',
    composts: 'মাটির জন্য সার',
    liquids: 'তরল সার',
    compostsNote: 'টবের মাটিতে মেশাতে হয়। ধীরে কাজ করে।',
    liquidsNote: 'জলে গুলে দিতে হয়। দ্রুত কাজ করে, তাই মেপে দিন।',
    ready: 'তৈরি হতে',
    effort: 'খাটুনি',
    smell: 'গন্ধ',
    effortLevel: { easy: 'সহজ', some: 'সপ্তাহে কয়েক মিনিট', daily: 'রোজ একটু' },
    smellLevel: { none: 'নেই', mild: 'হালকা', strong: 'কড়া' },
    days: (min: number, max: number) =>
      min === max ? `${num(min, 'bn')} দিন` : `${num(min, 'bn')}–${num(max, 'bn')} দিন`,
    months: (min: number, max: number) =>
      min === max ? `${num(min, 'bn')} মাস` : `${num(min, 'bn')}–${num(max, 'bn')} মাস`,
    batch: 'কতটা বানাতে চান?',
    needs: 'যা যা লাগবে',
    orElse: 'পাওয়া যাচ্ছে না?',
    steps: 'বানানোর পদ্ধতি',
    stepOf: (n: number, total: number) => `ধাপ ${num(n, 'bn')} / ${num(total, 'bn')}`,
    day: (n: number) => `দিন ${num(n, 'bn')}`,
    dayRange: (from: number, to: number) => `দিন ${num(from, 'bn')} থেকে ${num(to, 'bn')}`,
    why: 'কেন?',
    next: 'পরের ধাপ',
    previous: 'আগের ধাপ',
    seeReady: 'হয়ে গেছে। আবার দেখুন',
    isReady: 'তৈরি হয়েছে কি?',
    use: 'কীভাবে দেবেন',
    feed: 'সার',
    water: 'জল',
    compostParts: (n: number) => `${num(n, 'bn')} ভাগ সার`,
    mixParts: (n: number) => `${num(n, 'bn')} ভাগ টবের মাটি`,
    often: 'কতদিন পরপর',
    keeps: 'কতদিন রাখা যায়',
    problems: 'কিছু গোলমাল হলে',
    keepOut: 'এগুলি কখনও দেবেন না',
    summer: 'গরমকালে',
    monsoon: 'বর্ষাকালে',
    careful: 'সাবধান',
    unit: {
      g: (n: string) => `${n} গ্রাম`,
      kg: (n: string) => `${n} কেজি`,
      ml: (n: string) => `${n} মিলি`,
      l: (n: string) => `${n} লিটার`,
      count: (n: string) => `${n}টি`,
      bucket: (n: string) => `${n} বালতি`,
      handful: (n: string) => `${n} মুঠো`,
    },
  },
};

export default bn;
