/** Writes the shop's tools and the round plant portraits used in every list. */
import { at, dropShadow, lit, radial, render, shade } from './kit.mjs';
import { plant, PLANTS } from './plants.mjs';
import { POT } from './pots.mjs';
import { TOOLS } from './tools.mjs';

const plate = (c) =>
  `<circle r="118" fill="${radial([[0, lit(c, 0.55)], [0.7, c], [1, shade(c, 0.07)]], [0.36, 0.3, 0.8])}"/>`;

const PLATE = { secateurs: '#f7dcc4', trowel: '#dbe9cf', 'hand-fork': '#d5e6ea', 'watering-can': '#fbe3ac', sprayer: '#fbdcd8', gloves: '#dfe3f1' };
for (const [id, tool] of Object.entries(TOOLS))
  await render(`shop/${id}.webp`, plate(PLATE[id]) + dropShadow(at(0, 0, tool(), { s: id === 'watering-can' || id === 'sprayer' ? 0.98 : 1.06 }), { dy: 5, amount: 5, opacity: 0.25 }), [-120, -120, 240, 240], 540);

const TINT = { rosa: '#f9d9da', 'jasminum-sambac': '#cde5c8', 'bougainvillea-glabra': '#f7d5e4', 'gerbera-jamesonii': '#ffe0b0', 'adenium-obesum': '#c9e5ec', generic: '#dcebcf' };
for (const id of [...PLANTS, 'generic']) {
  const { back, mid, front } = plant(id);
  await render(`plants/${id}.webp`,
    `<clipPath id="round"><circle r="118"/></clipPath>${plate(TINT[id])}<g clip-path="url(#round)">${at(0, 62, POT[id]() + back + mid + front, { s: 1.62 })}</g>`,
    [-120, -120, 240, 240], 480);
}
