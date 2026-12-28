import { lesson, step, symptom, type VisualGuide } from './types';

const jasmine: VisualGuide = {
  plant: 'jasminum-sambac',
  lessons: [
    lesson('best', 'flowering', 'A basket of mogra a day', { k: 'pick' }, [
      step({ k: 'timeline', marks: ['11', '12', '2', '3'] }, 'Next March starts this November', 'The numbers are months. Cut in November, shoots grow all winter, buds form in February and the first flowers open in March.'),
      step({ k: 'cutBack', tag: '45 cm' }, 'Cut the whole plant to 45 cm', 'Each flower sits on a new shoot, so more shoots means more flowers. This one hard cut is what makes the season.', 'Never cut hard from March to October. You would be cutting off the flowers.'),
      step({ k: 'feed', tag: '1–1.5 kg', what: 'granules' }, 'Then one big meal', 'When new shoots appear, spread 1 to 1.5 kg of old manure or compost on a 30 cm pot, with 50 g of bone meal.'),
      step({ k: 'sun', hours: 6, when: 'day' }, 'All the sun you have', 'Six hours is the minimum. In part shade it stays green and pretty, and gives almost no flowers.'),
      step({ k: 'finger', depth: '3 cm' }, 'Steady water while buds form', 'Check every morning from February. One dry spell now and the buds dry up without opening.'),
      step({ k: 'pick' }, 'Pick every morning', 'Take the closed buds at sunrise, when the scent is strongest. Daily picking also removes bud worms before they spread.'),
      step({ k: 'plant', stage: 'bloom', sparkle: true }, 'What you are aiming for', 'A low, dense mound with buds at every tip from March to October. It reaches full flowering in about its third year.'),
    ]),
    lesson('pot', 'mix', 'Pot it right', { k: 'potSize', best: 'big' }, [
      step({ k: 'mix', parts: [{ material: 'garden-soil', parts: 3 }, { material: 'compost', parts: 3 }, { material: 'river-sand', parts: 2 }, { material: 'cocopeat', parts: 1 }] }, 'Mix a rich soil', 'Mogra is hungry, so a third of the mix is compost. Make sure it is old and crumbly. Fresh manure burns roots.'),
      step({ k: 'potSize', best: 'big', tag: '30 cm' }, 'Give it a big pot', 'At least 30 cm across and just as deep. A cramped mogra stays alive but flowers thinly.'),
      step({ k: 'depth' }, 'Same depth as before', 'Match the old soil line on the stem. Leave 3 cm at the rim so water has room to soak in.', 'Do not bury the base of the stem. It rots.'),
      step({ k: 'rest', days: '5', where: 'shade' }, 'Five days of shade', 'Water it in well and keep it in bright shade. Then move it into full sun and leave it there.'),
    ]),
    lesson('water', 'water', 'Water it well', { k: 'finger', depth: '3 cm' }, [
      step({ k: 'finger', depth: '3 cm' }, 'Dry at 3 cm? Water', 'In the flowering season that is about every two days, and daily in the hottest weeks.'),
      step({ k: 'pour', where: 'base' }, 'Soak it right through', 'Pour until water runs from the hole. Morning is best. Above 40°C, water again in the evening.'),
      step({ k: 'rest', days: '5', where: 'dry', stage: 'bare' }, 'Go easy after the November cut', 'A bare plant hardly drinks. Water every five days or so until the new leaves come.', 'Wet soil around a leafless plant is the one way this prune goes wrong.'),
    ]),
    lesson('feed', 'feed', 'Two meals a year', { k: 'feed', tag: '50 g', what: 'granules' }, [
      step({ k: 'feed', tag: '1–1.5 kg', what: 'granules' }, 'Meal one: after the prune', 'In late November or December, once shoots appear. Old manure, 50 g of bone meal and a tablespoon of wood ash.'),
      step({ k: 'feed', what: 'granules' }, 'Meal two: June or July', 'One large handful of vermicompost, scratched into the top. Once is enough.'),
      step({ k: 'noFeed' }, 'Nothing in between', 'Feeding hard in the flowering months makes big dark leaves and few flowers. Leave it hungry.'),
    ]),
    lesson('cut', 'prune', 'The November cut', { k: 'cutBack', tag: '45 cm' }, [
      step({ k: 'cutBack', tag: '45 cm' }, 'Last week of November', 'Measure 45 to 50 cm up from the soil and cut everything to that height. It feels like too much. It is right.'),
      step({ k: 'openCentre' }, 'Clear out the weak wood', 'Remove dead, thin and crossing stems completely. Leave an open frame of strong ones.'),
      step({ k: 'potSize', best: 'big' }, 'Repot now if it needs it', 'If roots show at the surface or the hole, move it up today. This is the one time it will not cost you flowers.'),
      step({ k: 'plant', stage: 'shoots' }, 'Leave it alone all winter', 'It looks bare for six to eight weeks. Every shoot you see growing will carry flowers in March, so do not trim them.'),
    ]),
    lesson('season', 'weatherRainHeavy', 'Survive the monsoon', { k: 'shelter', how: 'rain' }, [
      step({ k: 'shelter', how: 'rain' }, 'Lift the pot', 'Stand it on bricks so it drains. It can take rain on its leaves, but not water around its roots.'),
      step({ k: 'openCentre' }, 'Let air through the middle', 'From August, thin out dead and crossing stems. Moving air is most of your protection from leaf blight and wilt.'),
      step({ k: 'symptom', pic: 'budBorer' }, 'Bin every damaged bud', 'Rain brings midges and bud worms. Clear fallen buds and leaves off the soil each week to break their cycle.'),
      step({ k: 'shelter', how: 'cold' }, 'Protect it from cold nights', 'Below about 8°C, move it against a wall or under a roof. In a northern winter that is often all it needs.'),
    ]),
  ],
  symptoms: [
    symptom('budBorer', 'Buds with holes, or falling early', 'Bud worm or midge. Split one open to check.', ['Pick off every damaged bud and bin it.', 'Clear the soil surface and loosen the top 3 cm.', 'Nothing inside? Then it was thirst. Water steadily.']),
    symptom('noFlowers', 'Lots of leaves, few flowers', 'Overfed, short of sun, or missed its November cut.', ['Stop feeding for this season.', 'Check for six hours of sun.', 'Plan the 45 cm cut for November. Under three years old, just wait.']),
    symptom('veins', 'New leaves yellow, veins green', 'Short of iron. Common on mogra.', ['Spray 5 g of ferrous sulphate per litre on the leaves.', 'Repeat monthly until new leaves come green.']),
    symptom('lowerYellow', 'Lower leaves yellow, spreading up', 'Wet soil means wilt or root rot. Dry soil means hunger or thirst.', ['Feel the soil first. The cures are opposites.', 'Wet: stop watering and clear the drainage.', 'Take a few healthy cuttings now, just in case.']),
    symptom('spots', 'Red-brown spots that spread', 'Leaf blight, usually in the rains.', ['Pick off spotted leaves and bin them.', 'Thin the middle so air moves through.']),
    symptom('webbing', 'Dusty leaves with tiny red mites', 'Red spider mite, in dry warm weather.', ['Jet water under the leaves daily for a week.', 'Bin the worst leaves.']),
  ],
};

export default jasmine;
