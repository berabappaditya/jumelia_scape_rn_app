import { lesson, step, symptom, type VisualGuide } from './types';

const adenium: VisualGuide = {
  plant: 'adenium-obesum',
  lessons: [
    lesson('best', 'flowering', 'A desert rose in full bloom', { k: 'plant', stage: 'bloom', sparkle: true }, [
      step({ k: 'timeline', marks: ['0', '3', '6', '8'] }, 'Cut in February, flowers by spring', 'The numbers are weeks, roughly. It flowers only on new growth, and one hard cut in mid-February turns each branch into two or three.'),
      step({ k: 'sun', hours: 6, when: 'day' }, 'Six to eight hours of sun', 'Your most open, most exposed spot. In part shade it stretches and will not bud. It cannot live indoors.'),
      step({ k: 'dryCycle' }, 'One dry spell, then a soak', 'In late February, hold back water for about a week, until the base shows its first fine wrinkles. Then water thoroughly.', 'Once a year only. Never on a plant under two years old, and never in the rains.'),
      step({ k: 'feed', tag: '1–2 g / L', what: 'liquid' }, 'Feed lightly as it grows', 'From March, use a balanced feed at 1 to 2 g per litre every 15 days. Too much makes a big green plant with no flowers.'),
      step({ k: 'deadhead' }, 'Pinch off old flowers', 'Take them at the base of the flower stalk. Left on, they turn into long seed pods that drain the plant.'),
      step({ k: 'plant', stage: 'bloom', sparkle: true }, 'What you are aiming for', 'A fat, firm base, short even branches and flowers at every tip, from March to May and again in October and November.'),
    ]),
    lesson('pot', 'mix', 'Pot it right', { k: 'depth' }, [
      step({ k: 'mix', parts: [{ material: 'cinder', parts: 7 }, { material: 'vermicompost', parts: 1.5 }, { material: 'cocopeat', parts: 1 }, { material: 'bone-meal', parts: 0.5 }] }, 'Mix mostly stone', 'Seventy percent washed cinder looks extreme and is right. No cinder? Use crushed brick in 4 to 8 mm pieces.', 'Rinse the cinder until the water runs clear. The dust blocks drainage.'),
      step({ k: 'drain', tag: '5 s' }, 'Water should fall straight through', 'Pour some in. It must run out of the bottom within a few seconds. If it pools, add more grit.'),
      step({ k: 'depth' }, 'Keep the fat base above the soil', 'The swollen base is a stem that stores water, not a root. Bury it and it rots. If unsure, plant higher.'),
      step({ k: 'rest', days: '4', where: 'dry' }, 'Leave it dry for four days', 'This is the opposite of other plants. Cut roots must seal before they touch water, or rot walks in.'),
      step({ k: 'rest', days: '7', where: 'shade' }, 'Then water, and a week of shade', 'Give it a full soak on about the fourth day. After a week in bright shade, move it into full sun.'),
    ]),
    lesson('water', 'water', 'Water it safely', { k: 'press' }, [
      step({ k: 'lift' }, 'Lift the pot', 'Light means dry, so water it. Heavy means wait. After two weeks your hands will know the difference.'),
      step({ k: 'finger', depth: '5 cm' }, 'Check 5 cm down', 'Water only when it is dry that deep. In spring that is every day or two. In December, every two to four weeks.'),
      step({ k: 'pour', where: 'base' }, 'All or nothing', 'Pour until water runs from the holes, in the morning, keeping the base dry. Never leave it standing in a saucer.', 'Little splashes only keep the base damp.'),
      step({ k: 'press' }, 'Wrinkled or soft?', 'Press the base with your thumb. Wrinkled but firm means thirsty, so water it. Soft means rot, so stop and cut.'),
    ]),
    lesson('feed', 'feed', 'Feed it lightly', { k: 'feed', tag: '1–2 g / L', what: 'liquid' }, [
      step({ k: 'feed', tag: '1–2 g / L', what: 'liquid' }, 'March and April: every 15 days', 'Use a balanced 19-19-19 at 1 to 2 g per litre, on damp mix. That is less than the packet says, on purpose.', 'Mix it outdoors and keep the powder away from children.'),
      step({ k: 'feed', what: 'granules' }, 'Prefer organic? Vermicompost', 'A small handful once a month, scratched into the top. Keep it away from the swollen base.'),
      step({ k: 'feed', tag: '1/2 tsp', what: 'granules' }, 'October and November: potash', 'Add half a teaspoon of wood ash to a handful of vermicompost, once a month. It gives firmer flowers and deeper colour.'),
      step({ k: 'noFeed' }, 'Nothing in rain, winter or heat', 'No feed from June to September, in December and January, above 38°C, or for three weeks after a cut.'),
    ]),
    lesson('cut', 'prune', 'The February cut', { k: 'cutBack', tag: '1/3' }, [
      step({ k: 'cutBack', tag: '1/3' }, 'Shorten every branch by a third', 'Pick a dry day in mid-February. Cut back to where the branch is as thick as a pencil.', 'Wear gloves. The milky sap is poisonous if swallowed. Wash your hands and bin the cuttings.'),
      step({ k: 'cutAngle' }, 'Cut just above a ring', 'Look for the faint ring where a leaf once grew. The new buds are there. Blot the white sap with tissue.'),
      step({ k: 'rest', days: '4', where: 'dry', stage: 'bare' }, 'Let the cuts dry', 'No water for a few days. Bright shade for a week. No feed until new leaves are opening.'),
      step({ k: 'sucker' }, 'Watch below the graft', 'A fast shoot from under the graft ring is the rootstock. Cut it off flush, or it takes over with plain flowers.'),
    ]),
    lesson('shape', 'caudex', 'Build a fat trunk', { k: 'raise', tag: '2–5 cm' }, [
      step({ k: 'plant', stage: 'leafy' }, 'Start with a seed-grown plant', 'Only seedlings grow their own fat base. Cuttings never do, and on a grafted plant the base belongs to the rootstock.'),
      step({ k: 'raise', tag: '2–5 cm' }, 'Lift it a little each February', 'At repotting, set it 2 to 5 cm higher than before. The bared roots thicken and join the trunk.', 'Never lift more in one year. The plant loses its working roots.'),
      step({ k: 'rest', days: '7', where: 'dry' }, 'Dry for five to seven days', 'Wedge the base with bits of cinder so it stands firm. Water only after the cut roots have sealed.'),
      step({ k: 'shelter', how: 'heat' }, 'Shade the bare roots', 'Fresh skin burns. Give it a few weeks of bright shade before full sun. In five or six years it looks like a bonsai.'),
    ]),
    lesson('season', 'weatherRainHeavy', 'Survive the monsoon', { k: 'shelter', how: 'rain' }, [
      step({ k: 'shelter', how: 'rain' }, 'Keep the light, lose the rain', 'Most adeniums are lost between June and September. Put it under an eave or a clear sheet, raised on bricks.'),
      step({ k: 'press' }, 'Press the base every week', 'Firm is good. Any soft spot needs cutting out that same day.'),
      step({ k: 'lift' }, 'No feed, no cuts, little water', 'Water only when the mix has dried right through. In a wet spell that can be two weeks or more.'),
      step({ k: 'symptom', pic: 'leafDrop' }, 'In winter, let it sleep', 'Leaves yellow and fall in December. If the base is firm, it is only resting. Water every two to four weeks until February.'),
    ]),
  ],
  symptoms: [
    symptom('softBase', 'Base soft or squashy', 'Rot. Every day counts.', ['Take it out and wash off the mix.', 'Cut away all soft or brown tissue until the face is clean white. Wipe the blade each time.', 'Dry it fully in shade before replanting in fresh, dry, gritty mix.']),
    symptom('wrinkled', 'Base wrinkled but firm', 'It is thirsty and living off its own store.', ['Water it thoroughly.', 'It fills out again within a few days in the growing season.']),
    symptom('leafDrop', 'Leaves falling in winter', 'Normal rest if the base is firm.', ['Press the base. Firm means leave it alone.', 'Water every two to four weeks. No feed until March.']),
    symptom('noFlowers', 'Big and green, no flowers', 'Too little sun, too much nitrogen, or never pruned.', ['Count the sun hours. It needs six.', 'Stop mustard and neem cake.', 'Cut back by a third in February.']),
    symptom('chewed', 'Leaves vanishing overnight', 'A large oleander hawk moth caterpillar. It is harmless to you.', ['Look along the stems, where it lies hidden.', 'Pick it off by hand and move it far away.']),
    symptom('mealybug', 'White fluff in the joints', 'Mealybugs. They also hide on the roots.', ['Dab each one with a cotton bud and rubbing alcohol.', 'Rinse with a jet of water every few days.', 'Check the roots at the next repotting.']),
    symptom('webbing', 'Dull, speckled leaves', 'Spider mites, in dry spring heat.', ['Spray hard with water under the leaves for several mornings.', 'Move it somewhere with more air.']),
    symptom('spots', 'Brown spots with yellow rings', 'A leaf fungus from wet leaves. A nuisance, not a threat.', ['Pick off the spotted leaves and bin them.', 'Move it somewhere drier. Then check the base.']),
    symptom('sucker', 'A fast shoot from low down', 'The rootstock growing past the graft.', ['Trace it to its base and cut it flush.', 'Do not just shorten it.']),
  ],
};

export default adenium;
