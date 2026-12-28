import { lesson, step, symptom, type VisualGuide } from './types';

const bougainvillea: VisualGuide = {
  plant: 'bougainvillea-glabra',
  lessons: [
    lesson('best', 'flowering', 'Cover it in colour', { k: 'plant', stage: 'bloom', sparkle: true }, [
      step({ k: 'timeline', marks: ['0', '2', '5', '8'] }, 'Eight weeks from cut to colour', 'The numbers are weeks. Colour comes on new shoots, so prune first and let them grow. The big show follows about two months later.'),
      step({ k: 'potSize', best: 'snug', tag: '30 cm' }, 'Keep the pot tight', 'Crowded roots push it to flower. Leave it in a 30 cm pot for three or four years before moving up one size.'),
      step({ k: 'sun', hours: 6, when: 'day' }, 'Give it your hottest wall', 'Six hours of direct sun is the minimum and more is better. A baking west-facing wall is close to perfect.'),
      step({ k: 'dryCycle' }, 'Make it thirsty, then soak it', 'Water deeply. Wait until the leaves just start to droop. Soak again. Two or three rounds over three weeks bring on the colour.', 'Stop at a slight droop. Severe wilting makes every bud fall. Never do this to a sick or newly potted plant.'),
      step({ k: 'train' }, 'Tie the stems sideways', 'A stem tied flat flowers along its whole length. A stem growing straight up flowers only at the tip.'),
      step({ k: 'deadhead', tag: '5 cm' }, 'Trim each branch as it fades', 'Take a few centimetres off when its colour is over. It splits into two or three shoots, and each one flowers.'),
      step({ k: 'plant', stage: 'bloom', sparkle: true }, 'What you are aiming for', 'More colour than leaf, along every branch, from October into the new year and again in the summer heat.'),
    ]),
    lesson('pot', 'mix', 'Pot it right', { k: 'potSize', best: 'snug' }, [
      step({ k: 'mix', parts: [{ material: 'garden-soil', parts: 4 }, { material: 'river-sand', parts: 4 }, { material: 'compost', parts: 2 }] }, 'Mix a poor, gritty soil', 'Nearly half of it is sand, and that is deliberate. Rich soil gives you a green wall with no colour.'),
      step({ k: 'potSize', best: 'snug', tag: '30 cm' }, 'Choose a snug pot', 'Only a little bigger than the root ball, and no more than 30 cm across. A big pot means years of leaves.'),
      step({ k: 'depth' }, 'Slide it in, do not touch the roots', 'The roots are brittle. Ease the plant out with its soil on and set it at the same depth as before.', 'Do not tease the roots or shake the soil off. It may drop every leaf.'),
      step({ k: 'rest', days: '5', where: 'dry' }, 'Water once, then leave it', 'Soak it one time after planting. Then give it nothing for several days while the roots settle.'),
    ]),
    lesson('water', 'water', 'Water it less', { k: 'finger', depth: '5 cm' }, [
      step({ k: 'finger', depth: '5 cm' }, 'Wait for 5 cm of dry soil', 'Push a finger in. If you feel any dampness, do not water. This plant flowers on a little thirst.'),
      step({ k: 'pour', where: 'base' }, 'Then soak it right through', 'Pour until water runs from the hole, and stop until it dries again. Every three or four days in summer, weekly in winter.', 'A little every day gives you leaves and no colour.'),
      step({ k: 'symptom', pic: 'leafDrop' }, 'Leaves fell off? Check the stems', 'Firm green stems mean it is only sulking and will regrow. Do not water more. That is how the roots rot.'),
    ]),
    lesson('feed', 'feed', 'Feed it twice a year', { k: 'feed', tag: '50 g', what: 'granules' }, [
      step({ k: 'feed', tag: '50 g', what: 'granules' }, 'After the spring prune', 'In February or March, scratch 50 g of bone meal into the top of a 30 cm pot and water it in.'),
      step({ k: 'feed', tag: '1 tbsp', what: 'granules' }, 'When the rains end', 'In October, give one tablespoon of bone meal and one of wood ash. This feeds the best display of the year.'),
      step({ k: 'noFeed' }, 'No nitrogen, ever', 'Mustard cake, urea and heaps of compost turn colour into leaves. If it is green and not flowering, stop feeding.'),
    ]),
    lesson('cut', 'prune', 'Prune it', { k: 'cutBack', tag: '1/3+' }, [
      step({ k: 'cutBack', tag: '1/3+' }, 'Cut hard in February or March', 'Take off at least a third of last year’s growth. It takes hard pruning better than almost any plant you own.', 'Wear thick gloves and long sleeves. The thorns are hooked.'),
      step({ k: 'cutAngle' }, 'Leave two or three buds', 'Shorten each long shoot to a stub with two or three buds. Those buds break into the flowering shoots.'),
      step({ k: 'plant', stage: 'shoots' }, 'Do not drown it afterwards', 'With fewer leaves it drinks much less. Give one bone meal feed, then wait for the soil to dry as usual.'),
      step({ k: 'plant', stage: 'bud' }, 'Hands off from October', 'The shoots about to colour are the ones you would be cutting. Leave them alone until the show is over.'),
    ]),
    lesson('season', 'weatherRainHeavy', 'Use the monsoon', { k: 'shelter', how: 'rain' }, [
      step({ k: 'shelter', how: 'rain' }, 'Keep the roots out of water', 'Lift the pot on bricks and check that the hole is clear. Cover it if you can. Do not feed.'),
      step({ k: 'train' }, 'Expect leaves, and tie them in', 'No colour now is normal. Tie the long green stems sideways while they still bend. They carry the autumn show.'),
      step({ k: 'dryCycle' }, 'Cut the water when rain stops', 'Drying down after the monsoon is the signal to flower. Water sparingly from October and let the colour come.'),
      step({ k: 'shelter', how: 'cold' }, 'Move it for frost', 'Below about 5°C it drops its leaves. In a northern winter, stand it against a wall that has been in the sun.'),
    ]),
  ],
  symptoms: [
    symptom('noFlowers', 'Lots of leaves, no colour', 'Too comfortable: too much water, food, shade or pot.', ['Stop feeding.', 'Let the top 5 cm dry before every watering.', 'Check for six hours of sun, then run two or three dry rounds.']),
    symptom('leafDrop', 'Leaves dropping, stems still firm', 'It is sulking after a move, a cold night or a dry spell.', ['Do nothing. It will regrow.', 'Do not water more, feed it or move it again.']),
    symptom('softBase', 'Stem soft and black at the base', 'Root rot from wet soil. This one is urgent.', ['Stop watering and move it somewhere dry and airy.', 'Tip it out and cut away every black root.', 'Let the roots dry in shade, then use fresh gritty mix.']),
    symptom('mealybug', 'White fluff in the joints', 'Mealybugs, hiding where leaves meet the stem.', ['Dab each one with a cotton bud dipped in rubbing alcohol.', 'Check again every few days. They hide well.']),
    symptom('chewed', 'Ragged bites in the leaves', 'A looper caterpillar that feeds at night.', ['Go out after dark with a torch and pick them off.', 'Drop them in soapy water.']),
    symptom('aphids', 'Small insects on the new shoots', 'Aphids. They like soft, overfed growth.', ['Knock them off with a jet of water.', 'Stop any nitrogen feed.']),
    symptom('veins', 'New leaves yellow, veins green', 'Short of iron, usually from hard tap water.', ['Spray a weak chelated iron feed on the leaves once.', 'Replace the top layer of soil if it comes back.']),
  ],
};

export default bougainvillea;
