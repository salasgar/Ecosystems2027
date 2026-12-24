// Modelo de juguete: herbívoros que evolucionan su velocidad sobre un campo de plantas que
// rebrotan. Solo para ver qué velocidad sale con coste k·v^α·peso^2, α = 1 o 3.
// Uso: node juguete-herbivoros.mjs alfa k ciclos semilla
// Copia modificada: solo herederos, arranque suave, gen testigo, estadisticas de eficacia, variantes por entorno.
// Uso: AGOT=1 BLOQ_MOV=1 BLOQ_CRIA=1 F=100 node sim.mjs ciclos semilla   (alfa=3, k=5e-4 fijos)
const alfa = 3, k = 5e-4;
const [CICLOS, SEMILLA] = process.argv.slice(2).map(Number);
const AGOT = +(process.env.AGOT ?? 1), BLOQ_MOV = +(process.env.BLOQ_MOV ?? 1), BLOQ_CRIA = +(process.env.BLOQ_CRIA ?? 1), FCONST = +(process.env.F ?? 100), DENS0 = +(process.env.DENS0 ?? 0.01), VFIJO = +(process.env.VFIJO ?? 0), KCAP = +(process.env.KCAP ?? 500);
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
const planta = new Float32Array(N); for (let c = 0; c < N; c++) planta[c] = TOPE * R();
// Herbívoros
const MANT = 1, CAP = 400, PESO_CAP = 0.1, PESO_BASE = 10, EFIC = 0.5, UMBRAL = 250, RESERVA = 100,
  CRIA_FIJO = 30, SIGMA_V = 0.1, SIGMA_FID = 0.05, MORT = 1e-5;
const MAX = 200000;
const x = new Float64Array(MAX), y = new Float64Array(MAX), E = new Float64Array(MAX),
  v = new Float64Array(MAX), th = new Float64Array(MAX), fid = new Float64Array(MAX), tes = new Float64Array(MAX), cls = new Uint8Array(MAX), nac = new Int32Array(MAX), hij = new Int32Array(MAX);
const cnt = new Int16Array(N);
let T = 0;
let n = 0;
const celda = (xx, yy) => { const c = ((Math.floor(xx + 0.5) % COL) + COL) % COL, f = Math.floor(yy + 0.5); return f * COL + c; };
function nace(xx, yy, ee, vv, tt, ff, te, cl) { const i = n++; x[i] = xx; y[i] = yy; E[i] = ee; v[i] = vv; th[i] = tt; fid[i] = ff; tes[i] = te; cls[i] = cl; nac[i] = T; hij[i] = 0; cnt[celda(xx, yy)]++; }
const NB = 4, ST = []; for (let b = 0; b < NB; b++) ST.push([null, { n: 0, vida: 0, hijos: 0 }, { n: 0, vida: 0, hijos: 0 }]);
const BURN = CICLOS * 0.2;
function muere(i) {
  if (T > BURN && cls[i] > 0) { const s = ST[Math.min(NB - 1, Math.floor(fid[i] * NB))][cls[i]]; s.n++; s.vida += T - nac[i]; s.hijos += hij[i]; }
  cnt[celda(x[i], y[i])]--; const j = --n;
  if (i !== j) { x[i] = x[j]; y[i] = y[j]; E[i] = E[j]; v[i] = v[j]; th[i] = th[j]; fid[i] = fid[j]; tes[i] = tes[j]; cls[i] = cls[j]; nac[i] = nac[j]; hij[i] = hij[j]; } }

for (let c = 0; c < N; c++) if (R() < DENS0) nace(c % COL, Math.floor(c / COL), 200, (VFIJO || 3 * R()), 2 * Math.PI * R(), R(), R(), 0);

const ref = (f) => { f = Math.abs(f); f = f % 2; return f > 1 ? 2 - f : f; };
const median = (a) => { if (!a.length) return NaN; a.sort((p, q) => p - q); return a[a.length >> 1]; };
const vecinos = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];

for (let t = 1; t <= CICLOS; t++) { T = t;
  for (let c = 0; c < N; c++) { const p = planta[c]; if (p > 0) planta[c] = Math.min(TOPE, p + CRECE); else if (R() < COLONIZA) planta[c] = 1; }
  const m0 = n; let i = m0 - 1;
  // Recorrido desde el final: los que nacen o se mueven por swap no se repiten (aprox.)
  for (; i >= 0; i--) {
    if (i >= n) continue;
    const peso = E[i] + PESO_CAP * CAP + PESO_BASE;
    E[i] -= MANT + (v[i] > 0 ? k * Math.pow(v[i], alfa) * peso * peso : 0);
    if (E[i] < 0 || R() < MORT) { muere(i); continue; }
    if (v[i] > 0) {
      const nx = x[i] + v[i] * Math.cos(th[i]); let ny = y[i] + v[i] * Math.sin(th[i]);
      if (ny < -0.5 || ny > FIL - 0.5) { th[i] = -th[i]; ny = y[i] + v[i] * Math.sin(th[i]); }
      if (ny >= -0.5 && ny <= FIL - 0.5) {
        const c0 = celda(x[i], y[i]), c1 = celda(nx, ny);
        if (c1 === c0) { x[i] = nx; y[i] = ny; } else if (!BLOQ_MOV || cnt[c1] === 0) { cnt[c0]--; cnt[c1]++; x[i] = nx; y[i] = ny; }
      }
    }
    const c = celda(x[i], y[i]);
    if (AGOT) { if (planta[c] > 0) { E[i] = Math.min(CAP, E[i] + EFIC * planta[c]); planta[c] = 0; } } else E[i] = Math.min(CAP, E[i] + EFIC * FCONST * Math.max(0, 1 - n / KCAP));
    if (E[i] > UMBRAL && E[i] >= RESERVA + CRIA_FIJO) {
      const [dx, dy] = vecinos[Math.floor(R() * 8)];
      const cx = Math.round(x[i]) + dx, cy = Math.round(y[i]) + dy;
      if (cy >= 0 && cy < FIL && (!BLOQ_CRIA || cnt[celda(cx, cy)] === 0) && n < MAX) {
        E[i] -= RESERVA + CRIA_FIJO;
        const vv = VFIJO ? VFIJO : Math.max(0, v[i] + SIGMA_V * normal());
        const ff = ref(fid[i] + SIGMA_FID * normal());
        const he = R() < ff; const tt = he ? th[i] : 2 * Math.PI * R();
        const te = ref(tes[i] + SIGMA_FID * normal()); hij[i]++;
        nace(((cx % COL) + COL) % COL, cy, RESERVA, vv, tt, ff, te, he ? 1 : 2);
      }
    }
  }
  if (t % (CICLOS / 20) === 0 || n === 0) {
    const fr = [], te = [], vv = []; for (let j = 0; j < n; j++) { fr.push(fid[j]); te.push(tes[j]); vv.push(v[j]); }
    let cub = 0, ep = 0; for (let c = 0; c < N; c++) if (planta[c] > 0) { cub++; ep += planta[c]; }
    const mean = (a) => a.reduce((p, q) => p + q, 0) / Math.max(a.length, 1);
    console.log(`t=${t} n=${n} fid_med=${median(fr).toFixed(3)} test_med=${median(te).toFixed(3)} fid_media=${mean(fr).toFixed(3)} test_media=${mean(te).toFixed(3)} v_med=${median(vv).toFixed(3)} plantas=${(cub / N).toFixed(2)} Ep=${(ep / Math.max(cub, 1)).toFixed(0)}`);
    if (n === 0) break;
  }
}
console.log('ST ' + JSON.stringify(ST.map(b => [b[1], b[2]])));
