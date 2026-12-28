import { lesson, step, symptom, type VisualGuide } from './types';

const gerbera: VisualGuide = {
  plant: 'gerbera-jamesonii',
  lessons: [
    lesson('best', 'flowering', 'Months of big blooms', { k: 'plant', stage: 'bloom', sparkle: true }, [
      step({ k: 'twist' }, 'Give up the first few flowers', 'The first blooms on a new plant are small and weak. Pull them out young, and let the plant spend its strength on leaves.'),
      step({ k: 'sun', hours: 4, when: 'morning' }, 'Morning sun, afternoon shade', 'Four to five hours of soft morning light makes better flowers than a whole day of hot sun.'),
      step({ k: 'feed', tag: '3 g / L', what: 'liquid' }, 'Alternate two feeds', 'From October, feed every 14 days. Use balanced 19:19:19 one time and 0:52:34 the next, at 3 to 4 g per litre.', 'Never use 0:52:34 alone. Without nitrogen it stops making leaves, and then flowers.'),
      step({ k: 'twist' }, 'Pull old flowers out weekly', 'Every fading flower you remove makes room for a new bud. Take two or three of the oldest outer leaves too.'),
      step({ k: 'divide' }, 'Split a crowded clump', 'Many small flowers means too many crowns. After 20 March, divide it so each piece has its own crown and roots.'),
      step({ k: 'plant', stage: 'bloom', sparkle: true }, 'What you are aiming for', 'A clean, open crown with several stalks rising at once, from October to April. Cool, bright, dry weather is its best season.'),
    ]),
    lesson('pot', 'mix', 'Pot it right', { k: 'depth' }, [
      step({ k: 'mix', parts: [{ material: 'garden-soil', parts: 4 }, { material: 'river-sand', parts: 3 }, { material: 'cocopeat', parts: 3 }] }, 'Mix a light, fast soil', 'There is no compost in it on purpose. Rich soil holds water, and wet roots are what kill a gerbera.'),
      step({ k: 'potSize', best: 'snug', tag: '20 cm' }, 'Small pot first', 'Start snug and move up only when roots fill the pot. A 20 cm pot, wider than it is deep, suits a grown plant.'),
      step({ k: 'depth' }, 'Keep the crown above the soil', 'The crown is the tight knot where every leaf begins. Set it 1 cm above the soil, so you can see the base of every shoot.', 'A buried crown looks fine on the day and rots within weeks.'),
      step({ k: 'pour', where: 'rim' }, 'Water around the edge', 'Pour near the rim, never into the centre. Then keep the pot in bright shade for a week.'),
    ]),
    lesson('place', 'light', 'Find its spot', { k: 'sun', hours: 4, when: 'morning' }, [
      step({ k: 'sun', hours: 4, when: 'morning' }, 'An east-facing balcony is ideal', 'It gets the gentle morning sun and is shaded by afternoon. Long, pale, floppy leaves mean it wants more light.'),
      step({ k: 'shelter', how: 'heat', tag: '32°C+' }, 'Net on by day, off by evening', 'In the hot months, cover it through the hottest hours and uncover it at dusk. It needs the cool night air.', 'A net left on all day and night makes soft, leggy plants.'),
    ]),
    lesson('water', 'water', 'Water on the droop', { k: 'droop' }, [
      step({ k: 'droop' }, 'Wait for a slight droop', 'When the leaves just begin to sag, water. It should stand up again within an hour or two.'),
      step({ k: 'pour', where: 'rim' }, 'Pour at the rim', 'Keep the centre dry. Water until it runs from the hole, then empty the saucer.'),
      step({ k: 'symptom', pic: 'crownRot' }, 'Still drooping? Stop', 'If it does not lift after watering, the problem is heat or rot. Look at the crown before you water again.', 'Watering a rotting gerbera finishes it.'),
    ]),
    lesson('feed', 'feed', 'Feed it well', { k: 'feed', tag: '3 g / L', what: 'liquid' }, [
      step({ k: 'pour', where: 'rim' }, 'Damp soil first', 'Water before you feed. Then pour the feed around the rim, away from the crown and the leaves.'),
      step({ k: 'feed', tag: '3 g / L', what: 'liquid' }, 'Every 14 days, October to April', 'Measure 3 to 4 g of 19:19:19 into a litre of water. In flower, swap every second feed for 0:52:34.', 'Do not guess the dose. Double strength burns the roots. Wash your hands afterwards.'),
      step({ k: 'feed', what: 'granules' }, 'Prefer organic? Vermicompost', 'Spread a small handful around the rim each month. It is slower, but it cannot burn. Keep it off the crown.'),
      step({ k: 'noFeed' }, 'Never mustard cake', 'It is good for a rose and can kill a gerbera. Also stop all feeding above 32°C and through the rains.'),
    ]),
    lesson('cut', 'prune', 'Twist, never cut', { k: 'twist' }, [
      step({ k: 'twist' }, 'Pull the whole stalk out', 'Hold it low, steady the plant with your other hand, and pull sideways with a sharp twist. It comes away clean.', 'A cut stalk leaves a hollow stub. It fills with water and rots into the crown.'),
      step({ k: 'symptom', pic: 'lowerYellow' }, 'Do the same with old leaves', 'Pull off yellow outer leaves, two or three at a time. Never take more than a quarter of the plant.'),
      step({ k: 'underleaf' }, 'Look underneath as you go', 'Whitefly, mites and aphids all start under the leaves. In the first week they simply wash off.'),
    ]),
    lesson('season', 'weatherRainHeavy', 'Survive the monsoon', { k: 'shelter', how: 'rain' }, [
      step({ k: 'shelter', how: 'rain' }, 'Get it under cover before the rain', 'This season decides whether it lives. Use a clear sheet or a covered corner: full light, no rain, moving air.'),
      step({ k: 'droop' }, 'Water only when it droops', 'That may be once a week or less. Do not feed at all until the rains are over.'),
      step({ k: 'depth' }, 'Check the crown every time', 'It should be firm, dry and visible. Clear away any soil or fallen leaf that has crept over it.'),
    ]),
  ],
  symptoms: [
    symptom('crownRot', 'Centre soft, dark and sunken', 'Crown rot from water sitting in the centre. Act today.', ['Lift the plant and wash off the soil.', 'Cut away every soft brown part, back to firm white.', 'Dry it in shade for a few hours. Replant in fresh dry mix, crown high.']),
    symptom('noFlowers', 'Plenty of leaves, no flowers', 'Most often a buried crown. After that, too little light.', ['Scrape soil back until you can see the crown.', 'Give it four to five hours of morning sun.', 'Only then switch to the bloom feed.']),
    symptom('mildew', 'White powder on the leaves', 'Powdery mildew. It likes still, crowded air.', ['Pull off the worst leaves and bin them.', 'Move the pot somewhere breezier.']),
    symptom('whitefly', 'A white cloud when you touch it', 'Whitefly feeding under the leaves.', ['Hang a yellow sticky trap.', 'Hose under the leaves in the morning.', 'Bin the worst lower leaves.']),
    symptom('aphids', 'Insects on stalks and buds', 'Aphids. They deform the flowers.', ['Wipe or wash them off.', 'Check again in three days.']),
    symptom('webbing', 'Speckled leaves with faint webs', 'Spider mites, common in dry heat.', ['Spray water under the leaves every two days for a week.', 'Remove the worst leaves.']),
    symptom('lowerYellow', 'Outer leaves turning yellow', 'Wet soil means rotting roots. Otherwise it is age or hunger.', ['Check the crown and soil first.', 'If both are fine, pull the old leaves.', 'Restart the 14-day balanced feed.']),
    symptom('veins', 'New leaves yellow, veins green', 'Short of iron, often from hard water.', ['Replace the top layer of mix.', 'Give one micronutrient feed.']),
  ],
};

export default gerbera;
