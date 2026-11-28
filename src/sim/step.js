// Un pas de simulation : corps rigides, puis automate (mouvement, chaleur, chimie, contraintes, particules).
import { ST, AMB } from '../materials.js';
import { W, H, frame, type, temp, stamp, tick } from '../grid.js';
import { fall, gasMove } from './move.js';
import { conduct } from './heat.js';
import { react } from './chem.js';
import { structure } from './structure.js';
import { updateParticles } from './particles.js';
import { rigidStep } from './rigid.js';
import { pressure } from './pressure.js';
import { processBlasts } from './blast.js';

export function step() {
  tick();
  rigidStep();
  for (let y = H - 1; y >= 0; y--) {
    const ltr = ((frame + y) & 1) === 0;
    for (let k = 0; k < W; k++) {
      const x = ltr ? k : W - 1 - k, i = y * W + x;
      if (stamp[i] === frame) continue;
      const t = type[i], s = ST[t];
      if (s === 2 || s === 3) fall(i, x, y, t, s);
      else if (s === 4) gasMove(i, x, y, t);
      else if (s === 0) { const d = temp[i] - AMB; if (d > 4 || d < -4) gasMove(i, x, y, t); }
    }
  }
  pressure();
  conduct(); react(); processBlasts(); structure(); updateParticles();
}
