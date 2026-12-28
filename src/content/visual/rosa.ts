import { lesson, step, symptom, type VisualGuide } from './types';

const rosa: VisualGuide = {
  plant: 'rosa',
  lessons: [
    lesson('best', 'flowering', 'Grow show-size roses', { k: 'plant', stage: 'bloom', sparkle: true }, [
      step({ k: 'timeline', marks: ['0', '2', '5', '7'] }, 'Seven weeks from cut to flower', 'The numbers are weeks. Every rose opens on a new shoot, so to have flowers for a festival, trim the stems about seven weeks before it.', 'Do not trim for flowers from May to September. Heat and rain ruin the new shoots.'),
      step({ k: 'openCentre' }, 'Keep four or five strong canes', 'Fewer, thicker canes carry bigger flowers. Cut out everything thinner than a pencil and anything growing into the middle.'),
      step({ k: 'feed', tag: '50 g', what: 'granules' }, 'Load up before the flush', 'In early October, scratch 50 g of bone meal into the top of a 25 cm pot and water it in. It takes weeks to work, so go early.'),
      step({ k: 'disbud' }, 'One bud on each stem', 'On large-flowered roses, pinch off the side buds while they are pea-sized. All the strength goes into the one you leave.', 'Skip this on cluster roses. Their side buds are the display.'),
      step({ k: 'pour', where: 'base' }, 'Never dry once buds show', 'A pot that dries out now drops its buds. Check the soil every morning until the flowers open.'),
      step({ k: 'deadhead', tag: '10 cm' }, 'Cut low for the next flower', 'Cut 10 cm below the old bloom, just above a leaf with five leaflets. The bud there makes a strong stem and the next rose.'),
      step({ k: 'plant', stage: 'bloom', sparkle: true }, 'What you are aiming for', 'A flower on every cane, green leaves right down to the soil, and a fresh flush about every seven weeks from October to April.'),
    ]),
    lesson('pot', 'mix', 'Pot it right', { k: 'depth' }, [
      step({ k: 'mix', parts: [{ material: 'compost', parts: 4 }, { material: 'garden-soil', parts: 3 }, { material: 'river-sand', parts: 2 }, { material: 'cocopeat', parts: 1 }] }, 'Mix the soil', 'Measure with any cup. Add 50 g of bone meal for a 25 cm pot and stir until it is one colour.'),
      step({ k: 'rest', days: '21', where: 'shade', stage: 'empty' }, 'Let the mix rest three weeks', 'Bone meal and oil cake heat up as they break down. Keep the filled pot shaded and slightly damp, then plant.'),
      step({ k: 'drain', tag: '10 s' }, 'Do the ten-second test', 'Pour water on the filled pot. It should disappear within ten seconds. If it sits there, mix in more river sand and test again.'),
      step({ k: 'potSize', best: 'snug', tag: '15 cm' }, 'Start small, then move up', 'A young rose goes in a 15 cm pot. Move it to 25 cm once it is growing hard. Big pots stay wet around small roots.'),
      step({ k: 'depth' }, 'Keep the knuckle above the soil', 'Find the swollen lump low on the stem. That is the graft, where your rose joins its roots. It must sit clear of the soil.'),
      step({ k: 'rest', days: '7', where: 'shade' }, 'Water well, then a week of shade', 'Water until it runs from the hole. Keep the pot in bright shade for seven days, then move it into full sun.'),
    ]),
    lesson('place', 'light', 'Find its spot', { k: 'sun', hours: 6, when: 'day' }, [
      step({ k: 'sun', hours: 6, when: 'day' }, 'Six hours of real sun', 'Each small sun is one hour. Count them on your terrace. Below six, a rose grows leaves and will not flower.'),
      step({ k: 'shelter', how: 'heat', tag: '38°C+' }, 'Shade it above 38°C', 'From late April, hang a shade net over the hottest hours. The plant rests in this heat, so smaller flowers are normal.'),
      step({ k: 'mulch', tag: '3 cm' }, 'Cover the soil in summer', 'A layer of dry leaves or straw keeps the roots cool and slows the drying. Keep it off the stem.'),
    ]),
    lesson('water', 'water', 'Water it well', { k: 'finger', depth: '2 cm' }, [
      step({ k: 'finger', depth: '2 cm' }, 'Ask your finger, not the clock', 'Push it in to the first knuckle. Dry there means water. Damp means wait until tomorrow.'),
      step({ k: 'pour', where: 'base' }, 'Soak the soil, not the leaves', 'Pour slowly at the base until water runs from the hole. Water in the morning, because leaves wet overnight get black spot.', 'A small splash every day only wets the top and leaves the roots dry.'),
    ]),
    lesson('feed', 'feed', 'Feed it well', { k: 'feed', tag: '1 tsp', what: 'granules' }, [
      step({ k: 'pour', where: 'base' }, 'Water first, always', 'Feed on dry soil burns the roots. Water the pot, let it drain, then feed.'),
      step({ k: 'feed', tag: '1 tsp', what: 'granules' }, 'March and April: build the plant', 'Every 15 days, scratch one teaspoon of old mustard cake powder into the top of a 25 cm pot. Water it in.'),
      step({ k: 'feed', tag: '1/2 tsp', what: 'granules' }, 'October to January: build the flowers', 'Once a month, add a handful of vermicompost with half a teaspoon of wood ash. Bone meal goes in once, at the start.'),
      step({ k: 'noFeed' }, 'Stop in heat and rain', 'No feed from May to September, or for three weeks after repotting. The roots cannot use it and will burn.'),
    ]),
    lesson('cut', 'prune', 'Prune it', { k: 'cutBack', tag: '1/3' }, [
      step({ k: 'cutBack', tag: '1/3' }, 'Late winter: take off a third', 'In February, shorten the whole plant by one third. It looks harsh. It is what makes the new shoots that carry flowers.'),
      step({ k: 'cutAngle' }, 'Slope the cut away from a bud', 'Find a bud that faces outward. Cut just above it at a slant, so water runs off the other side.', 'Blunt blades crush the stem and let dieback in. Sharpen and wipe them first.'),
      step({ k: 'openCentre' }, 'Open up the middle', 'Remove branches that cross or grow inward. Moving air through the centre is your best protection from fungus.'),
      step({ k: 'sucker' }, 'Remove shoots from below the graft', 'A fast, pale shoot from under the knuckle is the rootstock. It never flowers and it starves your rose. Cut it off right at its base.'),
      step({ k: 'plant', stage: 'shoots' }, 'Wait for new shoots, then feed', 'Keep the soil just damp. When fresh shoots are clearly growing, start the 15-day feeding again.'),
    ]),
    lesson('season', 'weatherRainHeavy', 'Survive the monsoon', { k: 'shelter', how: 'rain' }, [
      step({ k: 'shelter', how: 'rain' }, 'Lift it and shelter it', 'Stand the pot on bricks so water runs away. Move it under cover if you can, and never leave a saucer under it.'),
      step({ k: 'symptom', pic: 'blackTip' }, 'Check the tips every week', 'A tip turning black is dieback, the biggest killer of potted roses. It moves down a stem in days, so do not wait.'),
      step({ k: 'cutAngle' }, 'Cut back into clean green', 'Cut 5 to 6 cm below the black. If the cut face shows brown, go lower. Wipe the blade with spirit after every cut.'),
    ]),
  ],
  symptoms: [
    symptom('blackTip', 'Stem tip going black', 'Dieback, a fungus that travels down the stem.', ['Cut 5 to 6 cm below the black, into clean green wood.', 'Wipe the blade with spirit after every cut.', 'Move the pot out of the rain.']),
    symptom('noFlowers', 'Green and healthy, no flowers', 'Usually too little sun or too much nitrogen. More feed makes it worse.', ['Count the sun hours honestly. It needs six.', 'Stop mustard cake for a month.', 'Then scratch in 50 g of bone meal.']),
    symptom('sucker', 'One tall shoot with no thorns', 'A sucker from the rootstock. It will never flower.', ['Trace it down below the graft.', 'Cut it flush at its base. Shortening it only makes more.']),
    symptom('webbing', 'Dusty leaves with fine webs', 'Spider mites. They love hot, dry air.', ['Spray hard with plain water under the leaves, early in the day.', 'Repeat for several days.', 'Pick off and bin the worst leaves.']),
    symptom('aphids', 'Small insects packed on the buds', 'Aphids sucking the new growth.', ['Wipe them off or knock them off with a jet of water.', 'If you see ladybirds, leave them to eat the rest.']),
    symptom('thrips', 'Streaked petals, buds that will not open', 'Thrips, tiny insects hiding inside the flower.', ['Pick off the damaged buds and bin them.', 'Hang a blue sticky trap beside the plant.']),
    symptom('lowerYellow', 'Lower leaves turning yellow', 'Damp soil means too much water. Dry soil and pale leaves mean hunger.', ['Push a finger into the soil first.', 'Damp: stop watering and check the hole.', 'Dry: water, then restart the 15-day feed.']),
    symptom('veins', 'Yellow leaves with green veins', 'New leaves: short of iron. Old leaves: short of magnesium.', ['New leaves: replace the top 3 cm of soil with fresh compost.', 'Old leaves: one teaspoon of Epsom salt in a litre of water, once.']),
    symptom('crispEdge', 'Leaf edges brown and crisp', 'Salt burn from too much feed, or feeding dry soil.', ['Pour water through slowly until plenty has run out.', 'Skip the next two feeds.']),
  ],
};

export default rosa;
