/**
 * UI strings. English and Bengali.
 *
 * Rule from CLAUDE.md: no hardcoded user-facing strings, in any language.
 * Every string a user can read goes through here — if you find yourself typing
 * text inside a component, it belongs in this file instead.
 *
 * Hindi is deliberately absent from this build (POC scope is EN + BN), but the
 * shape is per-language so adding `hi` is a data change, not a code change.
 *
 * Never build a sentence by concatenation — word order differs between these
 * languages. Where a value must appear inside a sentence, the whole sentence is
 * a function taking the value.
 *
 * Numbers inside those sentences are converted to the block's own script. Each
 * language block knows which script it is, so it passes its own tag to `num`.
 */

import { num } from './num';

export type Lang = 'en' | 'bn';

export const strings = {
  en: {
    appName: 'Jumelia Scape',
    preview: 'Early preview. Plant content is still being reviewed.',

    // Navigation
    navGarden: 'My Garden',
    navSeason: 'Season',
    navDiscover: 'Discover',
    navSettings: 'Settings',

    // Plant detail sections
    back: 'Back',
    tabNow: 'Now',
    tabSeason: 'Season',
    tabGuide: 'Guide',

    // Garden
    gardenEmpty: 'No plants yet',
    gardenEmptyBody: 'Add a plant and you will get care guidance straight away.',
    addPlant: 'Add a plant',
    plantCount: (n: number) => (n === 1 ? '1 plant' : `${n} plants`),
    inYourGarden: 'In your garden',

    // Now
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

    // Season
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

    // ---- Guide: section titles ------------------------------------------
    guideVarieties: 'Which one do you have?',
    guideSetup: 'Planting & setup',
    guideMix: 'Potting mix',
    guideWatering: 'Watering',
    guideLight: 'Light & placement',
    guideFeeding: 'Feeding',
    guidePruning: 'Pruning',
    guideProblems: 'Problems & pests',
    guideDeficiency: 'Reading the leaves',
    guidePropagation: 'Growing more plants',
    guideFlowering: 'Getting it to flower',
    guideRoutine: 'Routine care',
    guideTerms: 'Local names',
    guideAbout: 'About this plant',
    guideNothing: 'Nothing recorded for this plant yet.',
    guideContents: 'In this guide',

    // ---- Guide: labels ---------------------------------------------------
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
    partsRatio: (n: number) => `${n} parts`,
    substitutesLabel: 'Or use',
    guideDepth: (n: number, total: number) => `${n} of ${total} sections`,

    // Provenance strings are retained for the care-confidence meter only.
    // The Sources card was removed from the guide on 2026-08-18 — the reader
    // wants the instruction, not the bibliography.
    tierA: 'University source',
    tierB: 'Horticultural body',
    tierC: 'Unverified source',
    tierNone: 'Not yet sourced',

    // Confidence. Never a percentage — the engine does not produce one.
    confHigh: 'For your conditions',
    confMedium: 'Adjusted for the season',
    confLow: 'General guidance',

    // The six ritus. Transliterated, not translated to "Spring"/"Summer" — the
    // whole point of the model is that it is not the four Western seasons.
    rituNames: {
      vasant: 'Vasanta',
      grishma: 'Grishma',
      varsha: 'Varsha',
      sharad: 'Sharad',
      hemant: 'Hemanta',
      shishir: 'Shishira',
    } as Record<string, string>,

    // Labels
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

    // ---- Engine values -------------------------------------------------
    // The care engine returns data, not sentences (see src/care/engine.ts).
    // These turn its tagged values into readable copy.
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
    dueStopFeeding: 'Stop feeding',

    /**
     * Controlled vocabulary.
     *
     * The content model stores enum slugs (`free-draining`, `red-spider-mite`)
     * and the app used to print them with the hyphens swapped for spaces. That
     * is English leaking through the language layer.
     *
     * Anything missing here still falls back to the de-slugged form, so a new
     * enum value degrades to readable English rather than to a crash.
     */
    term: {
      // habit & category
      shrub: 'Shrub',
      vine: 'Climber',
      perennial: 'Perennial',
      climber: 'Climber',
      flowering: 'Flowering',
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
      // frequencies. These were reaching the screen as de-slugged enum values —
      // "annual", "as needed" — which is the authoring vocabulary leaking into
      // the reader's language.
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
      'nitrogen-reduction': 'Cutting back nitrogen',
      'phosphorus-feeding': 'Feeding phosphorus',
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

    // Discover
    catalogue: 'Plant catalogue',
    catalogueBody: 'Every plant here is written for Indian container growing.',
    addedToGarden: 'Added to your garden',
    alreadyAdded: 'Already in your garden',
    addNamed: (name: string) => `Add ${name}`,
    inGarden: 'In your garden',

    // ---- New UI copy ----------------------------------------------------
    /** Shown under every plant drawing. The app does not claim to have a photo
     *  of the user's plant, and an unlabelled illustration would imply it does. */
    illustration: 'Illustration',
    atAGlance: 'At a glance',
    openGuide: 'Full care guide',
    notRecordedGroup: 'Not recorded yet',
    notRecordedBody: 'These are not in this plant’s record yet, so the app is not guessing at them.',
    seasonAhead: 'Coming up',
    nothingDueGardenBody: (n: number) =>
      n === 1 ? 'Your plant needs nothing today.' : `None of your ${n} plants needs anything today.`,

    // Settings
    language: 'Language',
    languageEn: 'English',
    languageBn: 'বাংলা',
    about: 'About',
    aboutBody:
      'Care guidance for Indian home and rooftop gardeners, written for containers, balconies and terraces.',
    fallbackNote: 'Shown in English — Bengali translation in progress.',
  },

  bn: {
    appName: 'জুমেলিয়া স্কেপ',
    preview: 'প্রাথমিক সংস্করণ। গাছের তথ্য এখনও যাচাই করা হচ্ছে।',

    navGarden: 'আমার বাগান',
    navSeason: 'ঋতু',
    navDiscover: 'খুঁজুন',
    navSettings: 'সেটিংস',

    // 🔍 UNTRANSLATED. This is the back button's screen-reader label. It is left
    // in English deliberately rather than machine-translated (CR-5): a wrong
    // a11y label is worse than an obvious gap. Needs the Bengali translator.
    back: 'Back',
    tabNow: 'এখন',
    tabSeason: 'ঋতু',
    tabGuide: 'নির্দেশিকা',

    gardenEmpty: 'এখনও কোনও গাছ নেই',
    gardenEmptyBody: 'একটি গাছ যোগ করুন, সঙ্গে সঙ্গে যত্নের পরামর্শ পাবেন।',
    addPlant: 'গাছ যোগ করুন',
    plantCount: (n: number) => `${num(n, 'bn')}টি গাছ`,
    inYourGarden: 'আপনার বাগানে',

    nothingDue: 'আজ কিছু করার নেই',
    nothingDueBody: 'গাছটি ভালো আছে। পরিবর্তন হলে আবার দেখুন।',
    currently: 'এই মুহূর্তে',
    dimWater: 'জল',
    dimLight: 'আলো',
    dimFeed: 'সার',
    dimPrune: 'ছাঁটাই',
    dimRepot: 'টব বদল',
    notKnownYet: 'এখনও লেখা হয়নি',
    why: 'কেন?',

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
    } as Record<string, string>,

    // ---- Guide: section titles ----
    guideVarieties: 'আপনার কোনটি?',
    guideSetup: 'লাগানো ও প্রস্তুতি',
    guideMix: 'মাটির মিশ্রণ',
    guideWatering: 'জল দেওয়া',
    guideLight: 'আলো ও জায়গা',
    guideFeeding: 'সার',
    guidePruning: 'ছাঁটাই',
    guideProblems: 'রোগ ও পোকা',
    guideDeficiency: 'পাতা দেখে বোঝা',
    guidePropagation: 'নতুন চারা তৈরি',
    guideFlowering: 'ফুল ফোটাতে',
    guideRoutine: 'নিয়মিত যত্ন',
    guideTerms: 'চেনা নাম',
    guideAbout: 'গাছটি সম্পর্কে',
    guideNothing: 'এই গাছের জন্য এখনও কিছু লেখা হয়নি।',
    guideContents: 'এই নির্দেশিকায়',

    // ---- Guide: labels ----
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
    partsRatio: (n: number) => `${num(n, 'bn')} ভাগ`,
    substitutesLabel: 'বা ব্যবহার করুন',
    guideDepth: (n: number, total: number) => `${num(total, 'bn')}টির মধ্যে ${num(n, 'bn')}টি অংশ`,

    // 🔍 UNTRANSLATED — provenance and confidence wording is precisely the copy
    // where a loose translation would misrepresent how certain the advice is.
    tierA: 'University source',
    tierB: 'Horticultural body',
    tierC: 'Unverified source',
    tierNone: 'Not yet sourced',
    confHigh: 'For your conditions',
    confMedium: 'Adjusted for the season',
    confLow: 'General guidance',

    // Bengali has its own ষড়ঋতু tradition using exactly these six seasons.
    rituNames: {
      vasant: 'বসন্ত',
      grishma: 'গ্রীষ্ম',
      varsha: 'বর্ষা',
      sharad: 'শরৎ',
      hemant: 'হেমন্ত',
      shishir: 'শীত',
    } as Record<string, string>,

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

    // ---- Engine values ----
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
    dueStopFeeding: 'সার বন্ধ করুন',

    // 🔍 NEEDS TRANSLATOR REVIEW. Controlled-vocabulary terms. Pest names in
    // particular have regional common names a native reviewer should settle.
    term: {
      shrub: 'গুল্ম',
      vine: 'লতা',
      perennial: 'বহুবর্ষজীবী',
      climber: 'লতানো',
      flowering: 'ফুলের গাছ',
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
      'crown-rot': 'গোড়া পচা',
      'fungal-disease': 'ছত্রাক রোগ',
      dieback: 'ডগা শুকিয়ে যাওয়া',
      wilt: 'ঢলে পড়া রোগ',
      aphids: 'জাব পোকা',
      thrips: 'থ্রিপস',
      mealybug: 'মিলিবাগ',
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
    } as Record<string, string>,

    catalogue: 'গাছের তালিকা',
    catalogueBody: 'এখানকার প্রতিটি গাছ ভারতীয় টবে চাষের জন্য লেখা।',
    addedToGarden: 'বাগানে যোগ হয়েছে',
    alreadyAdded: 'ইতিমধ্যেই আপনার বাগানে আছে',
    addNamed: (name: string) => `${name} যোগ করুন`,
    inGarden: 'আপনার বাগানে',

    illustration: 'আঁকা ছবি',
    atAGlance: 'এক নজরে',
    openGuide: 'সম্পূর্ণ নির্দেশিকা',
    notRecordedGroup: 'এখনও লেখা হয়নি',
    notRecordedBody: 'এই গাছের তথ্যে এগুলি এখনও নেই, তাই অনুমান করা হচ্ছে না।',
    seasonAhead: 'সামনে যা আসছে',
    nothingDueGardenBody: (n: number) =>
      n === 1 ? 'আপনার গাছটির আজ কিছু লাগবে না।' : `আপনার ${num(n, 'bn')}টি গাছের কোনওটিরই আজ কিছু লাগবে না।`,

    language: 'ভাষা',
    languageEn: 'English',
    languageBn: 'বাংলা',
    about: 'পরিচিতি',
    aboutBody:
      'ভারতীয় বাড়ি ও ছাদের বাগানের জন্য যত্নের পরামর্শ — টব, বারান্দা ও ছাদের কথা মাথায় রেখে লেখা।',
    fallbackNote: 'ইংরেজিতে দেখানো হচ্ছে — বাংলা অনুবাদ চলছে।',
  },
} as const;

export type Strings = typeof strings.en;
