/**
 *     npm run art:lessons            paint every lesson sprite
 *     npm run art:lessons -- hand    repaint only names that start with "hand"
 */
import './plants.mjs';
import './pots.mjs';
import './weather.mjs';
import './hands.mjs';
import './leaves.mjs';
import './closeups.mjs';
import './extras.mjs';
import './tools.mjs';
import { paint } from './sprite.mjs';

await paint(process.argv[2]);
