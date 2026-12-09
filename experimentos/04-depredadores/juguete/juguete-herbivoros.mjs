// Modelo de juguete: herbívoros que evolucionan su velocidad sobre un campo de plantas que
// rebrotan. Solo para ver qué velocidad sale con coste k·v^α·peso^2, α = 1 o 3.
// Uso: node juguete-herbivoros.mjs alfa k ciclos semilla
const [alfa, k, CICLOS, SEMILLA] = process.argv.slice(2).map(Number);
const COL = 128, FIL = 64, N = COL * FIL;

function sfc32(a, b, c, d) {
  return () => { a |= 0; b |= 0; c |= 0; d |= 0; const t = (a + b | 0) + d | 0; d = d + 1 | 0;
    a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0; return (t >>> 0) / 4294967296; };
}
const R = sfc32(0x9e3779b9, 0x243f6a88, 0xb7e15162, SEMILLA); for (let i = 0; i < 20; i++) R();
let gs = null; const normal = () => { if (gs !== null) { const g = gs; gs = null; return g; }
  let u, v, s; do { u = 2 * R() - 1; v = 2 * R() - 1; s = u * u + v * v; } while (s >= 1 || s === 0);
  const f = Math.sqrt(-2 * Math.log(s) / s); gs = v * f; return u * f; };

// Plantas: energía por casilla (0 = no hay). Rebrote: una casilla vacía se coloniza con
// probabilidad COLONIZA por ciclo; la planta crece CRECE por ciclo hasta TOPE.
const COLONIZA = 0.002, CRECE = 0.5, TOPE = 150;
const planta = new Float32Array(N).fill(TOPE);
// Herbívoros
const MANT = 1, CAP = 400, PESO_CAP = 0.1, PESO_BASE = 10, EFIC = 0.5, UMBRAL = 250, RESERVA = 100,
  CRIA_FIJO = 30, SIGMA_V = 0.1, SIGMA_FID = 0.05, MORT = 1e-5;
const MAX = 200000;
const x = new Float64Array(MAX), y = new Float64Array(MAX), E = new Float64Array(MAX),
  v = new Float64Array(MAX), th = new Float64Array(MAX), fid = new Float64Array(MAX), esp = new Uint8Array(MAX);
const ocup = new Int32Array(N).fill(-1);
let n = 0;
const celda = (xx, yy) => { const c = ((Math.floor(xx + 0.5) % COL) + COL) % COL, f = Math.floor(yy + 0.5); return f * COL + c; };
function nace(xx, yy, ee, vv, tt, ff, ss) { const i = n++; x[i] = xx; y[i] = yy; E[i] = ee; v[i] = vv; th[i] = tt; fid[i] = ff; esp[i] = ss; ocup[celda(xx, yy)] = i; }
function muere(i) { ocup[celda(x[i], y[i])] = -1; const j = --n; if (i !== j) { x[i] = x[j]; y[i] = y[j]; E[i] = E[j]; v[i] = v[j]; th[i] = th[j]; fid[i] = fid[j]; esp[i] = esp[j]; ocup[celda(x[i], y[i])] = i; } }

for (let c = 0; c < N; c++) if (R() < 0.05) nace(c % COL, Math.floor(c / COL), UMBRAL, 3 * R(), 2 * Math.PI * R(), R(), R() < 0.5 ? 0 : 1);

const ref = (f) => { f = Math.abs(f); f = f % 2; return f > 1 ? 2 - f : f; };
const median = (a) => { if (!a.length) return NaN; a.sort((p, q) => p - q); return a[a.length >> 1]; };
const vecinos = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];

for (let t = 1; t <= CICLOS; t++) {
  for (let c = 0; c < N; c++) { const p = planta[c]; if (p > 0) planta[c] = Math.min(TOPE, p + CRECE); else if (R() < COLONIZA) planta[c] = 1; }
  const m0 = n; let i = m0 - 1;
  // Recorrido desde el final: los que nacen o se mueven por swap no se repiten (aprox.)
  for (; i >= 0; i--) {
    if (i >= n) continue;
    const peso = E[i] + PESO_CAP * CAP + PESO_BASE;
    E[i] -= MANT + (v[i] > 0 ? k * Math.pow(v[i], alfa) * peso * peso : 0);
    if (E[i] < 0 || R() < MORT) { muere(i); continue; }
    if (v[i] > 0) {
      let nx, ny;
      if (esp[i] === 0) { nx = x[i] + v[i] * normal(); ny = y[i] + v[i] * normal(); }
      else { nx = x[i] + v[i] * Math.cos(th[i]); ny = y[i] + v[i] * Math.sin(th[i]);
        if (ny < -0.5 || ny > FIL - 0.5) { th[i] = -th[i]; ny = y[i] + v[i] * Math.sin(th[i]); } }
      if (ny >= -0.5 && ny <= FIL - 0.5) {
        const c0 = celda(x[i], y[i]), c1 = celda(nx, ny);
        if (c1 === c0) { x[i] = nx; y[i] = ny; } else if (ocup[c1] < 0) { ocup[c0] = -1; ocup[c1] = i; x[i] = nx; y[i] = ny; }
      }
    }
    const c = celda(x[i], y[i]);
    if (planta[c] > 0) { E[i] = Math.min(CAP, E[i] + EFIC * planta[c]); planta[c] = 0; }
    if (E[i] > UMBRAL && E[i] >= RESERVA + CRIA_FIJO) {
      const [dx, dy] = vecinos[Math.floor(R() * 8)];
      const cx = Math.round(x[i]) + dx, cy = Math.round(y[i]) + dy;
      if (cy >= 0 && cy < FIL && ocup[celda(cx, cy)] < 0 && n < MAX) {
        E[i] -= RESERVA + CRIA_FIJO;
        const vv = Math.max(0, v[i] + SIGMA_V * normal());
        const ff = ref(fid[i] + SIGMA_FID * normal());
        const tt = R() < ff ? th[i] : 2 * Math.PI * R();
        nace(((cx % COL) + COL) % COL, cy, RESERVA, vv, tt, ff, esp[i]);
      }
    }
  }
  if (t % (CICLOS / 10) === 0 || n === 0) {
    const ve = [], vr = [], fr = []; for (let j = 0; j < n; j++) { if (esp[j] === 0) ve.push(v[j]); else { vr.push(v[j]); fr.push(fid[j]); } }
    let cub = 0, ep = 0; for (let c = 0; c < N; c++) if (planta[c] > 0) { cub++; ep += planta[c]; }
    console.log(`t=${t} errantes=${ve.length} v_med=${median(ve).toFixed(3)} | rumbo=${vr.length} v_med=${median(vr).toFixed(3)} fid_med=${median(fr).toFixed(2)} | plantas=${(cub / N).toFixed(2)} E_planta=${(ep / Math.max(cub, 1)).toFixed(0)}`);
    if (n === 0) break;
  }
}
