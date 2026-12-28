/** Writes the compost guides' art to `assets/compost/`. */
import { render } from './kit.mjs';
import * as C from './composting.mjs';
import { LARDER } from './larder.mjs';
import { sprayer, wateringCan } from './tools.mjs';

const out = (name, body, box, width, options) => render(`compost/${name}.webp`, body, box, width, options);

for (const [name, draw] of Object.entries(LARDER)) await out(`item-${name}`, draw(), [-48, -48, 96, 96], 160, { quality: 80 });

await out('stage', C.stage(), [0, 0, 320, 200], 720, { quality: 70 });
for (const kind of Object.keys(C.VESSEL)) {
  await out(`${kind}-back`, C.vesselBack(kind), [60, 56, 200, 144], 600, { quality: 76 });
  await out(`${kind}-front`, C.vesselFront(kind), [60, 56, 200, 144], 600, { quality: 78 });
}
for (const [name, draw] of Object.entries(C.MATERIAL)) await out(`fill-${name}`, draw(), [0, 0, 124, 110], 372, { quality: 66 });

await out('paddle', C.paddle(), [0, 0, 60, 136], 150);
await out('fork', C.fork(), [0, 0, 60, 126], 150);
await out('sieve', C.sieve(), [0, 0, 124, 44], 372);
await out('strainer', C.strainer(), [0, 0, 168, 60], 460);
await out('squeeze', C.squeeze(), [0, 0, 140, 74], 400);
await out('can', wateringCan({ shadow: false }), [-108, -80, 196, 150], 330);
await out('sprayer', sprayer({ shadow: false }), [-58, -92, 104, 184], 180);
await out('drops-water', C.drops('#5fb4d8'), [0, 0, 40, 30], 120);
await out('drops-gold', C.drops('#d79a30'), [0, 0, 40, 30], 120);
await out('spray', C.spray(), [0, 0, 40, 30], 120);
await out('sifting', C.sifting(), [0, 0, 96, 34], 240);
await out('steam', C.steam(), [0, 0, 80, 60], 160);
await out('lid', C.lid(), [0, 0, 180, 44], 480);
await out('cloth', C.cloth(), [0, 0, 180, 52], 480);
await out('awning', C.awning(), [0, 0, 320, 44], 640);
await out('moon', C.moon(), [-22, -22, 44, 44], 110);
