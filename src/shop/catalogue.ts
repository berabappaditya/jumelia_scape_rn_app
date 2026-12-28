import type { LocalizedText, Lang } from '../i18n';
import { num } from '../i18n/num';

/**
 * The shop catalogue.
 *
 * ⚠️ **Every record below is a sample.** There is no product list, stock or
 * price yet, so these exist to show the shop working and nothing more. A record
 * with `sample: true` is badged in the list and on its own page.
 *
 * To add a real product: add a record, leave `sample` out, and set `priceInr`.
 * To launch, delete the samples; the sample banner goes with the last of them.
 *
 * A price is never invented. A product without `priceInr` says so on screen,
 * because a placeholder number is the first thing a customer will quote back.
 *
 * The shop is browse-only: there is no cart, order or payment here.
 */

export type ProductKind = 'plant' | 'tool';

export type Product = {
  id: string;
  kind: ProductKind;
  name: LocalizedText;
  /** One line, shown in the list and at the top of the product page. */
  summary: LocalizedText;
  points: LocalizedText[];
  /** Safety information. Always shown, never folded away. */
  caution?: LocalizedText;
  /** A plant record this belongs with. Links to its care guide, and for a shop
   *  plant it also supplies the illustration. */
  plantId?: string;
  /** Whole rupees. Leave out until the price is real. */
  priceInr?: number;
  sample?: boolean;
};

export const products: Product[] = [
  // ---- Exclusive plants -------------------------------------------------
  {
    id: 'adenium-arabicum',
    kind: 'plant',
    sample: true,
    plantId: 'adenium-obesum',
    name: { en: 'Adenium arabicum', bn: 'অ্যাডেনিয়াম অ্যারাবিকাম', hi: 'अडेनियम अरेबिकम' },
    summary: {
      en: 'Grown for its wide, sculptural trunk.',
      bn: 'চওড়া, ভাস্কর্যের মতো কাণ্ডের জন্য লাগানো হয়।',
      hi: 'चौड़े, मूर्ति जैसे तने के लिए उगाया जाता है।',
    },
    points: [
      {
        en: 'The base thickens slowly, over years rather than seasons.',
        bn: 'গোড়া ধীরে মোটা হয়, এক মরসুমে নয়, কয়েক বছরে।',
        hi: 'इसका आधार धीरे-धीरे मोटा होता है, एक मौसम में नहीं, कई साल में।',
      },
      {
        en: 'The flowers are plain. Choose it for the shape.',
        bn: 'ফুল সাদামাটা। গড়নের জন্যই এই গাছ বাছুন।',
        hi: 'फूल साधारण होते हैं। इसे आकार के लिए चुनें।',
      },
    ],
    caution: {
      en: 'The sap is poisonous. Keep it away from children and pets.',
      bn: 'এর কষ বিষাক্ত। শিশু ও পোষা প্রাণীর নাগালের বাইরে রাখুন।',
      hi: 'इसका रस ज़हरीला होता है। बच्चों और पालतू जानवरों से दूर रखें।',
    },
  },
  {
    id: 'desi-rose',
    kind: 'plant',
    sample: true,
    plantId: 'rosa',
    name: { en: 'Desi rose', bn: 'দেশি গোলাপ', hi: 'देसी गुलाब' },
    summary: {
      en: 'Strong scent, and forgiving in the heat.',
      bn: 'তীব্র সুগন্ধ, গরমও সয়ে নেয়।',
      hi: 'तेज़ खुशबू, और गर्मी भी सह लेता है।',
    },
    points: [
      {
        en: 'A good first rose for a hot terrace.',
        bn: 'গরম ছাদের জন্য প্রথম গোলাপ হিসেবে ভালো।',
        hi: 'गर्म छत के लिए पहला गुलाब चुनना हो तो अच्छा है।',
      },
      {
        en: 'Recovers from mistakes that would kill an imported rose.',
        bn: 'যে ভুলে বিদেশি গোলাপ মরে যায়, এটি তা সামলে ওঠে।',
        hi: 'जिन गलतियों से विदेशी गुलाब मर जाता है, यह उनसे उबर आता है।',
      },
    ],
  },
  {
    id: 'bougainvillea-established',
    kind: 'plant',
    sample: true,
    plantId: 'bougainvillea-glabra',
    name: { en: 'Bougainvillea', bn: 'বাগানবিলাস', hi: 'बोगनविलिया' },
    summary: {
      en: 'A wall of colour for a sunny terrace.',
      bn: 'রোদেলা ছাদের জন্য রঙের দেওয়াল।',
      hi: 'धूप वाली छत के लिए रंगों की दीवार।',
    },
    points: [
      {
        en: 'The colour comes from papery bracts around small cream flowers.',
        bn: 'রংটা আসে কাগজের মতো ব্র্যাক্ট থেকে, আসল ফুল ছোট ও ক্রিম রঙের।',
        hi: 'रंग कागज़ जैसे सहपत्रों से आता है, असली फूल छोटे और क्रीम रंग के होते हैं।',
      },
      {
        en: 'Needs plenty of direct sun to colour well.',
        bn: 'ভালো রং ধরতে প্রচুর সরাসরি রোদ চাই।',
        hi: 'अच्छे रंग के लिए भरपूर सीधी धूप चाहिए।',
      },
    ],
    caution: {
      en: 'The stems have thorns. Wear gloves when you handle it.',
      bn: 'ডালে কাঁটা আছে। ধরার সময় দস্তানা পরুন।',
      hi: 'टहनियों में काँटे होते हैं। छूते समय दस्ताने पहनें।',
    },
  },
  {
    id: 'arabian-jasmine',
    kind: 'plant',
    sample: true,
    plantId: 'jasminum-sambac',
    name: { en: 'Arabian jasmine', bn: 'বেলি', hi: 'मोगरा' },
    summary: {
      en: 'White buds with a rich evening scent.',
      bn: 'সাদা কুঁড়ি, সন্ধ্যায় গাঢ় সুগন্ধ।',
      hi: 'सफ़ेद कलियाँ, शाम को गहरी खुशबू।',
    },
    points: [
      {
        en: 'Pick the flowers as buds, before they open.',
        bn: 'ফোটার আগে, কুঁড়ি অবস্থায় ফুল তুলুন।',
        hi: 'फूल खिलने से पहले, कली रहते ही तोड़ें।',
      },
      {
        en: 'Does well in a pot on a sunny balcony.',
        bn: 'রোদেলা বারান্দার টবে ভালো থাকে।',
        hi: 'धूप वाली बालकनी के गमले में अच्छा रहता है।',
      },
    ],
  },

  // ---- Gardening tools --------------------------------------------------
  {
    id: 'secateurs',
    kind: 'tool',
    sample: true,
    name: { en: 'Bypass secateurs', bn: 'ডাল ছাঁটার কাঁচি', hi: 'छँटाई की कैंची' },
    summary: {
      en: 'Clean cuts on living stems.',
      bn: 'কাঁচা ডালে পরিষ্কার কাট।',
      hi: 'हरी टहनियों पर साफ़ कट।',
    },
    points: [
      {
        en: 'The two blades slide past each other, so the stem is cut and not crushed.',
        bn: 'দুটি ফলা পাশ কাটিয়ে যায়, তাই ডাল থেঁতলে না গিয়ে কাটে।',
        hi: 'दोनों फलक एक-दूसरे के बगल से निकलते हैं, इसलिए टहनी कुचलती नहीं, कटती है।',
      },
      {
        en: 'Wipe the blades between plants so you do not carry disease across.',
        bn: 'এক গাছ থেকে অন্য গাছে যাওয়ার আগে ফলা মুছুন, রোগ ছড়াবে না।',
        hi: 'एक पौधे से दूसरे पर जाने से पहले फलक पोंछें, ताकि रोग न फैले।',
      },
    ],
    caution: {
      en: 'The blades are sharp. Close the lock when you put them down.',
      bn: 'ফলা ধারালো। রাখার সময় লক বন্ধ করুন।',
      hi: 'फलक तेज़ होते हैं। रखते समय लॉक बंद करें।',
    },
  },
  {
    id: 'trowel',
    kind: 'tool',
    sample: true,
    name: { en: 'Hand trowel', bn: 'খুরপি', hi: 'खुरपी' },
    summary: {
      en: 'For planting, potting and moving soil.',
      bn: 'চারা লাগানো, টব ভরা ও মাটি তোলার জন্য।',
      hi: 'पौधा लगाने, गमला भरने और मिट्टी उठाने के लिए।',
    },
    points: [
      {
        en: 'A narrow blade fits between plants in a crowded pot.',
        bn: 'সরু ফলা ভরা টবেও গাছের ফাঁকে ঢোকে।',
        hi: 'पतला फलक भरे गमले में भी पौधों के बीच पहुँचता है।',
      },
      {
        en: 'Rinse and dry it after use to keep rust away.',
        bn: 'মরচে এড়াতে ব্যবহারের পরে ধুয়ে শুকিয়ে রাখুন।',
        hi: 'ज़ंग से बचाने के लिए काम के बाद धोकर सुखाएँ।',
      },
    ],
  },
  {
    id: 'watering-can',
    kind: 'tool',
    sample: true,
    name: { en: 'Watering can', bn: 'ঝারি', hi: 'फुहारा कैन' },
    summary: {
      en: 'A soft shower that does not wash soil away.',
      bn: 'নরম ধারা, মাটি ধুয়ে যায় না।',
      hi: 'हल्की फुहार, जिससे मिट्टी नहीं बहती।',
    },
    points: [
      {
        en: 'The sprinkler head breaks the flow into a gentle shower for seedlings.',
        bn: 'ঝাঁঝরি মুখ জলকে চারার জন্য হালকা ধারায় ভাগ করে দেয়।',
        hi: 'छेद वाला मुँह पानी को पौध के लिए हल्की फुहार में बदल देता है।',
      },
      {
        en: 'The long spout reaches the soil without wetting the leaves.',
        bn: 'লম্বা নল পাতা না ভিজিয়ে মাটিতে জল পৌঁছে দেয়।',
        hi: 'लंबी नली पत्तियाँ भिगोए बिना मिट्टी तक पानी पहुँचाती है।',
      },
    ],
  },
  {
    id: 'hand-fork',
    kind: 'tool',
    sample: true,
    name: { en: 'Hand fork', bn: 'হাত-কাঁটা', hi: 'हाथ का काँटा' },
    summary: {
      en: 'Loosens the hard top layer of a pot.',
      bn: 'টবের উপরের শক্ত মাটি আলগা করে।',
      hi: 'गमले की ऊपरी सख़्त मिट्टी ढीली करता है।',
    },
    points: [
      {
        en: 'Helps water soak in instead of running off the top.',
        bn: 'জল উপর দিয়ে গড়িয়ে না গিয়ে ভিতরে ঢোকে।',
        hi: 'पानी ऊपर से बहने के बजाय अंदर जाता है।',
      },
      {
        en: 'Work shallowly near the stem, where the roots are close to the surface.',
        bn: 'কাণ্ডের কাছে অল্প গভীরে চালান, সেখানে শিকড় উপরের দিকেই থাকে।',
        hi: 'तने के पास हल्के हाथ से चलाएँ, वहाँ जड़ें ऊपर ही होती हैं।',
      },
    ],
  },
  {
    id: 'sprayer',
    kind: 'tool',
    sample: true,
    name: { en: 'Hand sprayer', bn: 'হাত স্প্রেয়ার', hi: 'हाथ का स्प्रेयर' },
    summary: {
      en: 'A fine mist for leaves and cuttings.',
      bn: 'পাতা ও কাটিংয়ের জন্য মিহি কুয়াশা।',
      hi: 'पत्तियों और कटिंग के लिए महीन फुहार।',
    },
    points: [
      {
        en: 'Reaches the undersides of leaves, where many insects hide.',
        bn: 'পাতার নিচের দিকেও পৌঁছায়, যেখানে অনেক পোকা লুকিয়ে থাকে।',
        hi: 'पत्तियों के नीचे तक पहुँचता है, जहाँ कई कीड़े छिपते हैं।',
      },
      {
        en: 'Rinse it out after every use so the nozzle does not block.',
        bn: 'প্রতিবার ব্যবহারের পরে ধুয়ে নিন, নজল আটকাবে না।',
        hi: 'हर बार काम के बाद धो लें, ताकि नोज़ल बंद न हो।',
      },
    ],
  },
  {
    id: 'gloves',
    kind: 'tool',
    sample: true,
    name: { en: 'Garden gloves', bn: 'বাগানের দস্তানা', hi: 'बागवानी के दस्ताने' },
    summary: {
      en: 'For thorns, sap and compost.',
      bn: 'কাঁটা, কষ ও সারের কাজের জন্য।',
      hi: 'काँटों, रस और खाद के काम के लिए।',
    },
    points: [
      {
        en: 'Useful for roses and bougainvillea, which have thorns.',
        bn: 'গোলাপ ও বাগানবিলাসের কাঁটার জন্য কাজে লাগে।',
        hi: 'गुलाब और बोगनविलिया के काँटों से बचने के लिए काम आते हैं।',
      },
      {
        en: 'Wash your hands after handling adenium sap, even with gloves on.',
        bn: 'দস্তানা পরলেও অ্যাডেনিয়ামের কষ ধরার পরে হাত ধুয়ে নিন।',
        hi: 'दस्ताने पहनने पर भी अडेनियम का रस छूने के बाद हाथ धोएँ।',
      },
    ],
  },
];

/** Whole rupees with Indian digit grouping (₹1,25,000), in the reader's
 *  numerals. Written out because Hermes on Android has no full ICU. */
export function rupees(amount: number, lang: Lang): string {
  const digits = String(Math.round(amount));
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  return num(`₹${head ? `${head},` : ''}${digits.slice(-3)}`, lang);
}
