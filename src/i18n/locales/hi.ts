import type { Translation } from '../types';
import { num } from '../num';

/**
 * Hindi — हिन्दी.
 *
 * ⚠️ **Status: partial, and deliberately shipped that way.**
 *
 * Hindi was previously "out of scope", which sounds like a decision and worked
 * like a wall: there was no Hindi file, `Lang` did not include `'hi'`, and
 * adding the language looked like a rewrite rather than a translation job. The
 * plant records have carried `display.hi` the whole time and theme.ts has always
 * computed Devanagari metrics — the only thing missing was the strings.
 *
 * So this file exists, incomplete and honest about it. Navigation, the Now tab,
 * the Season tab and the guide section titles are translated; the long-tail
 * labels are not. Everything absent falls back to English and the app says so
 * with the fallback banner.
 *
 * **This file is the worked example for adding a language.** To finish Hindi,
 * fill in the missing keys — `npm run i18n` lists them by name — and move
 * `status` to `draft` in `registry.ts`. To add Marathi or Tamil, copy this file,
 * add a descriptor, and start anywhere.
 *
 * Same caveats as Bengali: written by an assistant, so it may never move past
 * `draft` without a speaker reading it, and the pest names in particular are
 * where a non-speaker gets it wrong.
 */
export const hi: Translation = {
  appName: 'जुमेलिया स्केप',
  preview: 'प्रारंभिक संस्करण। पौधों की जानकारी अभी जाँची जा रही है।',

  // ---- Navigation -------------------------------------------------------
  navGarden: 'मेरा बगीचा',
  navSeason: 'ऋतु',
  navDiscover: 'खोजें',
  navSettings: 'सेटिंग्स',

  back: 'वापस जाएँ',
  tabNow: 'अभी',
  tabSeason: 'ऋतु',
  tabGuide: 'मार्गदर्शिका',

  // ---- Garden -----------------------------------------------------------
  gardenEmpty: 'अभी कोई पौधा नहीं',
  gardenEmptyBody: 'एक पौधा जोड़ें, देखभाल की सलाह तुरंत मिलेगी।',
  addPlant: 'पौधा जोड़ें',
  plantCount: (n: number) => `${num(n, 'hi')} पौधे`,
  inYourGarden: 'आपके बगीचे में',

  // ---- Now --------------------------------------------------------------
  nothingDue: 'आज कुछ करने की ज़रूरत नहीं',
  nothingDueBody: 'यह पौधा ठीक है। कुछ बदले तो फिर देखें।',
  currently: 'इस समय',
  dimWater: 'पानी',
  dimLight: 'रोशनी',
  dimFeed: 'खाद',
  dimPrune: 'छँटाई',
  dimRepot: 'गमला बदलना',
  notKnownYet: 'अभी दर्ज नहीं है',
  why: 'क्यों?',

  // ---- Season -----------------------------------------------------------
  seasonNow: (name: string) => `अभी ${name}`,
  thisSeason: 'इस ऋतु में',
  seasonNoEntry: 'इस ऋतु में इस पौधे की देखभाल में कोई बदलाव नहीं।',
  watchFor: 'ध्यान रखें',
  phase: 'अवस्था',
  monthNames: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई',
    'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  phaseNames: {
    'active-growth': 'बढ़ रहा है',
    flowering: 'फूल आ रहे हैं',
    fruiting: 'फल लग रहे हैं',
    'semi-dormant': 'विश्राम में',
    dormant: 'सुप्त',
    'stress-survival': 'तनाव में',
  },

  // ---- Weather ----------------------------------------------------------
  weather: 'मौसम',
  weatherFeelsLike: 'महसूस होता है',
  weatherHumidity: 'नमी',
  weatherRainToday: 'आज की बारिश',
  weatherWind: 'हवा',
  weatherHigh: 'अधिकतम',
  weatherLow: 'न्यूनतम',
  weatherUnavailable: 'अभी मौसम की जानकारी उपलब्ध नहीं है',
  weatherEnable: 'अपने इलाके का मौसम देखें',
  weatherTemp: (c: number) => `${num(c, 'hi')}°`,
  weatherPercent: (n: number) => `${num(n, 'hi')}%`,
  weatherMm: (mm: number) => `${num(mm, 'hi')} मिमी`,
  weatherKmh: (k: number) => `${num(k, 'hi')} किमी/घंटा`,
  weatherCodes: {
    clear: 'साफ़ आसमान',
    mainlyClear: 'अधिकतर साफ़',
    partlyCloudy: 'आंशिक बादल',
    overcast: 'बादल छाए हुए',
    fog: 'कोहरा',
    drizzle: 'बूँदाबाँदी',
    rainLight: 'हल्की बारिश',
    rain: 'बारिश',
    rainHeavy: 'भारी बारिश',
    showers: 'बौछारें',
    showersHeavy: 'तेज़ बौछारें',
    thunderstorm: 'आँधी-तूफ़ान',
    thunderstormHail: 'ओलों के साथ तूफ़ान',
    unknown: 'अज्ञात',
  },

  // ---- Location ---------------------------------------------------------
  location: 'स्थान',
  locationAllow: 'स्थान की अनुमति दें',
  locationDenied: 'स्थान बंद है',
  locationFinding: 'आपका स्थान खोजा जा रहा है…',

  // ---- Picture guide ----------------------------------------------------
  picTitle: 'चित्रों में मार्गदर्शिका',
  picIntro: 'एक चित्र, एक बार में एक काम। पहले कार्ड से शुरू करें।',
  picStartHere: 'यहाँ से शुरू करें',
  picSteps: (n: number) => `${num(n, 'hi')} चरण`,
  picStepOf: (n: number, total: number) => `${num(total, 'hi')} में से चरण ${num(n, 'hi')}`,
  picBack: 'पीछे',
  picNext: 'आगे',
  picDone: 'हो गया',
  picClose: 'बंद करें',
  picAvoid: 'सावधान',
  // Units on the drawings, keyed by the shorthand the scenes use.
  picUnit: { cm: 'सेमी', mm: 'मिमी', g: 'ग्राम', kg: 'किलो', L: 'लीटर', s: 'सेकंड', min: 'मिनट', tsp: 'छोटा चम्मच', tbsp: 'बड़ा चम्मच' },
  picProblemTitle: 'आपको क्या दिख रहा है?',
  picProblemIntro: 'जो चित्र आपके पौधे जैसा लगे, उस पर टैप करें।',
  picMeans: 'इसका मतलब',
  picDoNow: 'अभी यह करें',
  picYearTitle: 'एक कार्ड में पूरा साल',
  picYearFlowers: 'फूल',
  picYearFeed: 'खाद',
  picYearCut: 'मुख्य छँटाई',
  picYearRepot: 'गमला बदलें',
  picYearNow: (month: string) => `अभी ${month} है`,
  picCheckTitle: 'फूल क्यों नहीं आ रहे?',
  picCheckIntro: 'अपने पौधे को देखकर जवाब दें। जितना सही होगा, चित्र में उतने फूल खिलेंगे।',
  picCheckYes: 'हाँ',
  picCheckNo: 'अभी नहीं',
  picCheckScore: (n: number, total: number) => `${num(total, 'hi')} में से ${num(n, 'hi')} सही`,
  picCheckFirst: 'पहले इसे ठीक करें',
  picCheckAllGood: 'सब कुछ सही है। अब कुछ हफ़्ते इंतज़ार करें।',
  picCheckHow: 'कैसे करें, दिखाएँ',
  picPlanTitle: 'किस महीने क्या करें',
  picPlanIntro: 'किसी भी महीने पर टैप करें।',
  picPlanNow: 'यह महीना',
  picPlanJob: 'आपका काम',
  picPlanWatch: 'इस पर नज़र रखें',
  picPlanPrev: 'पिछला महीना',
  picPlanNext: 'अगला महीना',
  picVarTitle: 'अपना रंग चुनें',
  picVarIntro: 'रंग आया हुआ पौधा देखकर खरीदें। नाम के लेबल अक्सर ग़लत होते हैं।',
  picVarAll: 'सभी',
  picVarTag: { pot: 'गमले में अच्छा', two: 'दो रंग', leaf: 'चितकबरे पत्ते' },
  picFullGuide: 'पूरी लिखित मार्गदर्शिका पढ़ें',
  picFullGuideHide: 'लिखित मार्गदर्शिका छिपाएँ',

  // ---- Guide: stages ----------------------------------------------------
  // The stage titles are translated because they are the guide's navigation —
  // a contents page half in Hindi and half in English is harder to use than one
  // wholly in English. The stage intros and the long repotting and disease
  // labels are not yet done and fall back, which Settings reports honestly.
  stageStart: 'लगाने से पहले',
  stageDaily: 'रोज़ की देखभाल',
  stageGrow: 'जैसे-जैसे बढ़े',
  stageTrouble: 'कुछ गड़बड़ लगे तो',
  stageMore: 'और आगे',
  stageSections: (n: number) => `${num(n, 'hi')} भाग`,

  // ---- Guide: section titles -------------------------------------------
  guideVarieties: 'आपके पास कौन-सा है?',
  guideMix: 'गमले की मिट्टी तैयार करें',
  guideSetup: 'गमले में पौधा लगाना',
  guideLight: 'कहाँ रखें',
  guideWatering: 'पानी देना',
  guideFeeding: 'खाद',
  guideRoutine: 'छोटे नियमित काम',
  guidePruning: 'छँटाई',
  guideRepotting: 'गमला बदलना',
  guideFlowering: 'फूल लाने के लिए',
  guideCaudex: 'तना मोटा करना',
  guidePests: 'कीड़े-मकोड़े',
  guideDiseases: 'इस पौधे के रोग',
  guideCommonDiseases: 'हर गमले में होने वाले रोग',
  guideDeficiency: 'पत्तियाँ पढ़ना',
  guideOtherProblems: 'अन्य समस्याएँ',
  guidePropagation: 'नए पौधे बनाना',
  guideTerms: 'स्थानीय नाम',
  guideAbout: 'इस पौधे के बारे में',
  guideContents: 'इस मार्गदर्शिका में',

  // ---- Ritu -------------------------------------------------------------
  // Hindi uses the same six ritus, and these are their established names.
  rituNames: {
    vasant: 'वसंत',
    grishma: 'ग्रीष्म',
    varsha: 'वर्षा',
    sharad: 'शरद',
    hemant: 'हेमंत',
    shishir: 'शिशिर',
  },

  // ---- Engine values ----------------------------------------------------
  waterEvery: (days: number) => (days === 1 ? 'हर दिन' : `हर ${num(days, 'hi')} दिन में`),
  feedNow: 'इस महीने खाद दें',
  feedStop: 'अभी खाद न दें',
  pruneBlocked: 'इस महीने छँटाई न करें',
  repotEvery: (months: number) => `लगभग हर ${num(months, 'hi')} महीने में`,
  dueFeeding: 'खाद देने का समय',
  duePruning: 'छँटाई का समय',
  duePruningHold: 'अभी छँटाई न करें',
  dueStopFeeding: 'खाद देना बंद करें',

  // ---- Shop -------------------------------------------------------------
  shop: 'दुकान',
  shopBody: 'गमलों और छत के बगीचे के लिए ख़ास पौधे और औज़ार।',
  shopPlants: 'ख़ास पौधे',
  shopTools: 'बागवानी के औज़ार',
  shopSample: 'नमूना',
  shopSampleTitle: 'नमूना उत्पाद',
  shopSampleBody: 'यह दिखाने के लिए कि दुकान कैसी होगी। ये अभी बिक्री के लिए नहीं हैं।',
  shopPriceUnset: 'कीमत तय नहीं',
  shopCareGuide: 'देखभाल मार्गदर्शिका',
  beCareful: 'सावधान',
  illustration: 'चित्र',
  shopNotOpen: 'ऑर्डर अभी शुरू नहीं हुए हैं',

  // ---- Settings ---------------------------------------------------------
  language: 'भाषा',
  about: 'परिचय',
  fallbackNote: 'अंग्रेज़ी में दिखाया जा रहा है — अनुवाद जारी है।',
  langComplete: 'पूर्ण',
  langDraft: 'समीक्षा बाकी',
  langPartial: (percent: number) => `${num(percent, 'hi')}% अनुवादित`,

  // 🔍 Everything below this line is still missing and falls back to English:
  //    the guide labels, the controlled vocabulary, the Discover screen, the
  //    provenance strings. Run `npm run i18n` for the exact list.

  // ---- Compost ----------------------------------------------------------
  compost: {
    title: 'खुद खाद बनाएँ',
    subtitle: 'रसोई और बगीचे के कचरे से पौधों का भोजन',
    entryBody: (n: number) => `चित्रों के साथ ${num(n, 'hi')} तरीके, पत्तों की खाद से पंचगव्य तक`,
    have: 'घर में क्या है?',
    haveAll: 'सब दिखाएँ',
    haveLeaves: 'सूखे पत्ते',
    haveScraps: 'सब्ज़ी के छिलके',
    haveDung: 'गोबर',
    haveQuick: 'जल्दी चाहिए',
    composts: 'मिट्टी के लिए खाद',
    liquids: 'तरल खाद',
    compostsNote: 'गमले की मिट्टी में मिलाएँ। धीरे काम करती है।',
    liquidsNote: 'पानी में घोलकर दें। तेज़ असर करती है, इसलिए नापकर दें।',
    ready: 'तैयार होने में',
    effort: 'मेहनत',
    smell: 'गंध',
    effortLevel: { easy: 'आसान', some: 'हफ़्ते में कुछ मिनट', daily: 'रोज़ थोड़ा' },
    smellLevel: { none: 'नहीं', mild: 'हल्की', strong: 'तेज़' },
    days: (min: number, max: number) =>
      min === max ? `${num(min, 'hi')} दिन` : `${num(min, 'hi')}–${num(max, 'hi')} दिन`,
    months: (min: number, max: number) =>
      min === max ? `${num(min, 'hi')} महीने` : `${num(min, 'hi')}–${num(max, 'hi')} महीने`,
    batch: 'कितनी बनानी है?',
    needs: 'क्या चाहिए',
    orElse: 'नहीं मिल रहा?',
    steps: 'बनाने का तरीका',
    stepOf: (n: number, total: number) => `चरण ${num(n, 'hi')} / ${num(total, 'hi')}`,
    day: (n: number) => `दिन ${num(n, 'hi')}`,
    dayRange: (from: number, to: number) => `दिन ${num(from, 'hi')} से ${num(to, 'hi')}`,
    why: 'क्यों?',
    next: 'अगला चरण',
    previous: 'पिछला चरण',
    seeReady: 'हो गया। फिर से देखें',
    isReady: 'क्या तैयार है?',
    use: 'कैसे दें',
    feed: 'खाद',
    water: 'पानी',
    compostParts: (n: number) => `${num(n, 'hi')} भाग खाद`,
    mixParts: (n: number) => `${num(n, 'hi')} भाग गमले की मिट्टी`,
    often: 'कितने दिन में',
    keeps: 'कितने दिन रखें',
    problems: 'कुछ गड़बड़ लगे तो',
    keepOut: 'ये कभी न डालें',
    summer: 'गर्मी में',
    monsoon: 'बारिश में',
    careful: 'सावधान',
    unit: {
      g: (n: string) => `${n} ग्राम`,
      kg: (n: string) => `${n} किलो`,
      ml: (n: string) => `${n} मिली`,
      l: (n: string) => `${n} लीटर`,
      count: (n: string) => n,
      bucket: (n: string) => `${n} बाल्टी`,
      handful: (n: string) => `${n} मुट्ठी`,
    },
  },
};

export default hi;
