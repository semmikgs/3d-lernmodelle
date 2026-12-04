// Generator „Gesteinskreislauf“ (Erdkunde Klasse 5/6)
// Ansichten: Blockbild einer Landschaft (Gebirge – Fluss – Meer – Tiefe) mit den Vorgängen des Kreislaufs und der „Reise eines Steinchens“,
// Kreislauf-Schema mit Gesteinsproben, Gesteine im Vergleich (Granit, Basalt, Sandstein, Kalkstein, Gneis, Marmor).
// Gesteinsoberflächen werden pro Bildpunkt aus 3D-Rauschen berechnet (Kristalle, Schichten, Bänderung, Adern, Fossilien).
import * as THREE from 'three';
import { textSprite, entsorge as entsorgeObj, stil, zufall } from './hilfen.js';

export const ANSICHTEN = { landschaft: 'Gesteinskreislauf in der Landschaft', schema: 'Kreislauf als Schema', gesteine: 'Gesteine im Vergleich' };
export const STATIONEN = ['alle Vorgänge', '1 Verwitterung', '2 Abtragung und Transport', '3 Ablagerung', '4 Verfestigung', '5 Metamorphose', '6 Aufschmelzen', '7 Aufstieg und Erstarrung', '8 Hebung'];
export const standard = () => ({ ansicht: 'landschaft', station: 0, bewegung: false, beschriftung: false });
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const klemm = v => Math.max(0, Math.min(255, v));
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- Rauschen ----------
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function rauschen(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(i, j, k), hash(i + 1, j, k), u), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}
const fbm = (x, y, z) => (rauschen(x, y, z) + 0.5 * rauschen(2 * x + 11, 2 * y, 2 * z) + 0.25 * rauschen(4 * x, 4 * y + 7, 4 * z)) / 1.75;
const korn = (x, y, z, s) => hash(Math.floor(x * s), Math.floor(y * s), Math.floor(z * s)) - 0.5;

// ---------- Gesteinsfarben (Koordinaten etwa −1 … 1) ----------
function granitF(x, y, z, q = 13) {                                                               // Kristalle als Voronoi-Zellen
  const X = x * q, Y = y * q, Z = z * q, i0 = Math.floor(X), j0 = Math.floor(Y), k0 = Math.floor(Z); let best = 9, id = 0;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) {
    const dx = i + hash(i, j, k) - X, dy = j + hash(j, k, i) - Y, dz = k + hash(k, i, j) - Z, d = dx * dx + dy * dy * 1.3 + dz * dz;
    if (d < best) { best = d; id = hash(i + 17, j - 5, k + 3); } }
  const n = korn(x, y, z, 160) * 16;
  if (id < 0.4) return id < 0.22 ? [222 + n, 168 + n, 150 + n] : [236 + n, 220 + n, 204 + n];          // Feldspat rosa/weiß
  if (id < 0.85) return [160 + n, 162 + n, 170 + n];                                                 // Quarz grau
  return [30 + n * 0.4, 29 + n * 0.4, 33 + n * 0.4];                                                 // Glimmer schwarz
}
function basaltF(x, y, z) {
  if (rauschen(x * 13 + 3, y * 13, z * 13) > 0.8) return [20, 20, 22];                                    // Gasblasen
  if (korn(x, y, z, 60) > 0.487) return [96, 114, 60];                                                    // Olivin-Körnchen
  const b = 50 + 30 * fbm(x * 10, y * 10, z * 10) + korn(x, y, z, 120) * 14; return [b, b, b + 4];
}
function sandsteinF(x, y, z) {
  const s = 0.5 + 0.5 * Math.sin(y * 15 + 2.5 * fbm(x * 1.5, y * 1.5, z * 1.5)), n = korn(x, y, z, 110) * 30;
  return [214 - 26 * s + n, 178 - 42 * s + n, 128 - 36 * s + n];
}
function kalkF(x, y, z) { const n = (fbm(x * 5, y * 5, z * 5) - 0.5) * 30 + korn(x, y, z, 100) * 10; return [222 + n, 215 + n, 194 + n]; }
function gneisF(x, y, z) {
  const t = y * 8 + 3.2 * fbm(x * 1.2, y * 1.2, z * 1.2) + 0.6 * Math.sin(x * 3), v = Math.sin(t) + 0.35 * Math.sin(t * 3.1 + x * 2);
  const n = (hash(Math.floor(x * 60), Math.floor(y * 150), Math.floor(z * 60)) - 0.5) * 26;
  if (v > 0.6) return [52 + n * 0.4, 50 + n * 0.4, 56 + n * 0.4]; if (v < -0.5) return [206 + n, 160 + n, 148 + n]; return [196 + n, 194 + n, 190 + n];
}
function marmorF(x, y, z) {
  const w = Math.abs(Math.sin(x * 2.2 + y * 1.3 + 6 * fbm(x * 1.4, y * 1.4, z * 1.4))), n = fbm(x * 6, y * 6, z * 6) * 14 - 7;
  let c = [238 + n, 236 + n, 232 + n]; if (w < 0.045) { const a = 1 - w / 0.045; c = c.map(v => v * (1 - a * 0.28)); }
  if (korn(x, y, z, 150) > 0.47) c = c.map(v => v + 12); return c;
}
function ammonit(r, a) {                                                                                    // logarithmische Spirale mit Rippen
  const b = Math.log(2.3) / (2 * Math.PI), s = (Math.log(Math.max(r, 0.02)) / b - a) / (2 * Math.PI), fr = s - Math.floor(s);
  const rib = 0.5 + 0.5 * Math.sin(a * 26 + Math.log(Math.max(r, 0.02)) * 5);
  return fr < 0.1 || r > 0.93 ? [112, 98, 76] : [198 - 20 * rib, 182 - 20 * rib, 148 - 18 * rib];
}
const GESTEIN = {
  granit: { name: 'Granit', farbe: granitF, form: [1.25, 0.85, 1], rau: 0.7, block: 0.15, text: 'Tiefengestein: Magma erstarrt langsam\nin der Tiefe → große Kristalle\n(Feldspat, Quarz, Glimmer)' },
  basalt: { name: 'Basalt', farbe: basaltF, form: [1.2, 0.8, 1], rau: 0.85, block: 0.1, text: 'Ergussgestein: Lava erstarrt schnell\nan der Oberfläche → winzige Kristalle,\nLöcher von Gasblasen' },
  sandstein: { name: 'Sandstein', farbe: sandsteinF, form: [1.3, 0.72, 1], rau: 0.95, block: 0.6, text: 'Sandkörner, die zusammengepresst\nund verkittet wurden → Schichten,\nkörnige Oberfläche' },
  kalkstein: { name: 'Kalkstein', farbe: kalkF, form: [1.3, 0.75, 1], rau: 0.85, block: 0.55, text: 'aus Kalkschalen von Meerestieren\n→ oft mit Versteinerungen\n(Fossilien, hier Ammoniten)' },
  gneis: { name: 'Gneis', farbe: gneisF, form: [1.3, 0.8, 1], rau: 0.6, block: 0.3, text: 'aus Granit durch Druck und Hitze\n→ Mineralien in Bändern\n(gestreift)' },
  marmor: { name: 'Marmor', farbe: marmorF, form: [1.25, 0.82, 1], rau: 0.35, block: 0.35, text: 'aus Kalkstein durch Druck und Hitze\n→ glitzernd kristallin,\noft mit Adern' },
};

function stein(typ, gr = 1.3, seed = 1) {
  const G = GESTEIN[typ], W = 512, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), bild = g.createImageData(W, H);
  const fossilien = typ === 'kalkstein' ? [[0.35, 0.38, 0.86, 0.24], [-0.6, -0.15, 0.78, 0.17], [0.2, -0.6, 0.77, 0.13]].map(([a, b, d, R]) => {
    const v = V(a, b, d).normalize(), t1 = V(0, 1, 0).cross(v).normalize(), t2 = v.clone().cross(t1); return { v, t1, t2, R }; }) : [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const th = (j + 0.5) / H * Math.PI, ph = (i + 0.5) / W * 2 * Math.PI;
    const x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
    let col = G.farbe(x + seed * 1.7, y, z);
    for (const f of fossilien) { if (x * f.v.x + y * f.v.y + z * f.v.z < 0.9) continue; const d = V(x, y, z).sub(f.v), lx = d.dot(f.t1), ly = d.dot(f.t2), r = Math.hypot(lx, ly) / f.R; if (r < 1) col = ammonit(r, Math.atan2(ly, lx)); }
    const o = 4 * (j * W + i); bild.data[o] = klemm(col[0]); bild.data[o + 1] = klemm(col[1]); bild.data[o + 2] = klemm(col[2]); bild.data[o + 3] = 255;
  }
  g.putImageData(bild, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.SphereGeometry(1, 128, 96), P = geo.attributes.position, d = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) {
    d.fromBufferAttribute(P, i).normalize();
    const kasten = 1 / Math.pow(d.x ** 4 + d.y ** 4 + d.z ** 4, 0.25);                     // würfelige Form für geschichtete Gesteine
    let f = (1 - G.block) + G.block * kasten * 0.85;
    f *= 1 + 0.36 * (fbm(d.x * 1.4 + seed, d.y * 1.4, d.z * 1.4) - 0.5) + 0.06 * (rauschen(d.x * 7, d.y * 7 + seed, d.z * 7) - 0.5);
    P.setXYZ(i, d.x * f * G.form[0] * gr, d.y * f * G.form[1] * gr, d.z * f * G.form[2] * gr);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: G.rau, metalness: 0 }));
}

function pfeilBahn(pts, farbe, r = 0.12) {
  const k = new THREE.CatmullRomCurve3(pts), mat = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.45, transparent: true, emissive: farbe, emissiveIntensity: 0.15 });
  const rohr = new THREE.Mesh(new THREE.TubeGeometry(k, 64, r, 10), mat), tan = k.getTangent(1);
  const spitze = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 16), mat); spitze.position.copy(k.getPoint(1)).addScaledVector(tan, r * 2); spitze.quaternion.setFromUnitVectors(V(0, 1, 0), tan);
  const g = new THREE.Group(); g.add(rohr, spitze); g.userData = { mat, kurve: k }; return g;
}
const FARBE = { exogen: 0x2563eb, verfestigung: 0x92400e, meta: 0x7c3aed, schmelz: 0xdc2626, aufstieg: 0xea580c, hebung: 0x0d9488 };
const TEXTE = [
  '',
  '1 Verwitterung: Frost, Hitze, Wasser und Pflanzenwurzeln zerkleinern das Gestein im Gebirge.',
  '2 Abtragung und Transport: Bäche und Flüsse tragen Steine, Sand und Schlamm fort.\nUnterwegs werden die Steine kleiner und rund.',
  '3 Ablagerung: Im Meer fließt das Wasser langsam. Sand und Schlamm sinken zu Boden\nund bilden Schicht um Schicht (Sediment).',
  '4 Verfestigung: Neue Schichten drücken von oben. Das lockere Sediment wird zu festem\nSedimentgestein – zum Beispiel Sandstein oder Kalkstein.',
  '5 Metamorphose: Tief in der Erde ist es heiß und der Druck ist groß. Das Gestein wird\numgewandelt, ohne zu schmelzen: metamorphes Gestein (zum Beispiel Gneis, Marmor).',
  '6 Aufschmelzen: Noch tiefer wird es so heiß, dass das Gestein schmilzt: Es entsteht Magma.',
  '7 Erstarrung: Magma steigt auf. Erstarrt es langsam in der Tiefe, entsteht Granit (Tiefengestein).\nKommt es als Lava aus einem Vulkan und erstarrt schnell, entsteht Basalt (Ergussgestein).',
  '8 Hebung: Bei der Gebirgsbildung wird das Gestein langsam nach oben gehoben.\nAn der Oberfläche verwittert es wieder – der Kreislauf beginnt von vorn.',
];

// ===================== Landschaft =====================
const BX = 13, BZ = 6.5, UNTEN = -9.2, KUESTE = 2.6, VX = -1.3;
const flussZ = x => -3.3 + 0.35 * Math.sin(x * 0.7);
const kegel = (x, z) => { const r = Math.hypot(x - VX, z); let c = r < 2.6 ? 2.1 * (1 - r / 2.6) ** 1.15 : 0; if (r < 0.38) c -= 0.32 * (1 - (r / 0.38) ** 2); return c; };
function hoehe(x, z) {
  const fz = flussZ(x), tal = Math.exp(-(((z - fz) / 1.3) ** 2));
  let h = 0.4 - 0.5 * glatt(KUESTE - 1.5, KUESTE + 0.2, x) - 1.6 * glatt(KUESTE + 0.2, KUESTE + 5, x);
  const berg = glatt(-3.5, -6.5, x) * (1.6 + 2.4 * fbm(x * 0.32 + 3, 0.5, z * 0.38 + 1) + 0.9 * Math.exp(-(((x + 9.5) / 2.2) ** 2)) + 0.5 * Math.abs(rauschen(x * 1.1, z * 1.1, 2) - 0.5));
  h += berg * (1 - 0.55 * tal);
  h -= 0.22 * Math.exp(-(((z - fz) / 0.35) ** 2)) * (1 - glatt(KUESTE - 0.5, KUESTE + 0.5, x));
  return h + kegel(x, z) + 0.06 * (fbm(x * 1.5, z * 1.5, 4) - 0.5);
}
const magmaOben = x => -7.7 + 0.3 * Math.sin(x * 0.6) + 0.15 * Math.sin(x * 1.7 + 1);
const metaOben = x => -4.5 + 0.25 * Math.sin(x * 0.8 + 0.5);
// Farbe im Schnitt: [r, g, b, glüht]
function schnittFarbe(x, y, top, vorne) {
  if (y > top) return null;
  const d = top - y, mt = magmaOben(x);
  if (y < mt) { const f = Math.min(1, (mt - y) / 1.4); return [255, 150 - 70 * f + 22 * Math.sin(x * 3 + y * 2), 40 - 25 * f, 1]; }
  if (vorne) {
    if (((x - VX) / 1.5) ** 2 + ((y + 5.0) / 0.75) ** 2 < 1) return [245, 118, 30, 1];                                  // Magmakammer
    if (y > -5 && Math.abs(x - VX - 0.08 * Math.sin(y * 2)) < 0.16 + 0.03 * Math.max(0, y)) return [250, 128, 35, 1];    // Schlot
    if (y < -5.4 && Math.abs(x - (VX + 0.4 - (y + 5.9) * 0.6)) < 0.2) return [245, 110, 30, 1];                                    // Zufuhr
    const kg = kegel(x, 0); if (kg > 0.02 && y > top - kg) { const k = Math.floor(d / 0.18) % 2; return k ? [62, 60, 64, 0] : [92, 74, 66, 0]; }  // Basalt-Lavadecken
  }
  // Pluton aus Granit mit Zufuhrkanal, älterer Granit im Gebirge (durch Hebung freigelegt)
  const pr = ((x + 8.3) / 2.5) ** 2 + ((y + 4.7) / 1.8) ** 2 + 0.08 * Math.sin(x * 4 + y * 3), hals = Math.abs(x + 8.0 + 0.4 * Math.sin(y)) < 0.55 && y < -5.5;
  const alt = ((x + 11) / 1.5) ** 2 + ((y - 1.0) / 2.6) ** 2 < 1 + 0.1 * Math.sin(y * 3);
  if (pr < 1 || hals || alt) { const c = granitF(x * 0.95, y * 0.95, 0.3); return [c[0], c[1], c[2], 0]; }
  if (pr < 1.32) return [118 + korn(x, y, 0, 30) * 20, 104, 98, 0];                                                     // Kontaktzone
  const f = 1 + y / 30, n = korn(x, y, 1, 40) * 18;
  const xg = -4.3 + (y + 4) * 0.3;
  if (x < xg) {                                                                                                         // Gneis unter dem Gebirge (steil gefaltet)
    const t = x * 3.2 + 1.4 * Math.sin(y * 0.9 + x * 0.4) + 0.8 * fbm(x * 0.8, y * 0.8, 3), v = Math.sin(t) + 0.25 * Math.sin(t * 3.3);
    const c = v > 0.75 ? [96, 92, 100] : v < -0.6 ? [176, 158, 152] : [146, 140, 144]; return [c[0] * f + n, c[1] * f + n, c[2] * f + n, 0];
  }
  if (y < metaOben(x)) {                                                                                                // metamorphe Zone
    const t = y * 5.5 + 1.0 * Math.sin(x * 1.1 + y * 0.6) + 0.8 * fbm(x * 0.8, y * 0.8, 5), v = Math.sin(t) + 0.25 * Math.sin(t * 3.3);
    const c = v > 0.75 ? [104, 96, 116] : v < -0.6 ? [170, 160, 172] : [138, 130, 146]; return [c[0] * f + n, c[1] * f + n, c[2] * f + n, 0];
  }
  if (d < 0.32 && x > -3.2) { const c = top < 0 ? [196, 184, 150] : [224, 200, 150]; return [c[0] + n * 1.5, c[1] + n * 1.5, c[2] + n * 1.5, 0]; }  // lockeres Sediment
  const ly = y - 0.06 * x, k = ((Math.floor((-ly + 0.08 * Math.sin(x * 1.3)) / 0.5) % 4) + 4) % 4;
  const c = [[206, 174, 124], [150, 144, 134], [214, 208, 188], [186, 128, 96]][k]; return [c[0] * f + n, c[1] * f + n, c[2] * f + n, 0];
}
function flaeche(u0, u1, topFn, farbFn, breite) {
  const tops = [], W = breite; let ymax = -1e9;
  for (let i = 0; i < W; i++) { tops.push(topFn(u0 + (u1 - u0) * (i + 0.5) / W)); ymax = Math.max(ymax, tops[i]); } ymax += 0.1;
  const H = Math.round(W * (ymax - UNTEN) / (u1 - u0));
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const c1 = mk(), c2 = mk(), g1 = c1.getContext('2d'), g2 = c2.getContext('2d'), b1 = g1.createImageData(W, H), b2 = g2.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = u0 + (u1 - u0) * (i + 0.5) / W, y = ymax - (ymax - UNTEN) * (j + 0.5) / H, c = farbFn(u, y, tops[i]), o = 4 * (j * W + i);
    if (!c) { const cc = farbFn(u, tops[i] - 0.01, tops[i]); if (!cc) continue; b1.data[o] = klemm(cc[0]); b1.data[o + 1] = klemm(cc[1]); b1.data[o + 2] = klemm(cc[2]); b1.data[o + 3] = 255; continue; }
    b1.data[o] = klemm(c[0]); b1.data[o + 1] = klemm(c[1]); b1.data[o + 2] = klemm(c[2]); b1.data[o + 3] = 255;
    if (c[3]) { b2.data[o] = 255; b2.data[o + 1] = 120; b2.data[o + 2] = 30; } b2.data[o + 3] = 255;
  }
  g1.putImageData(b1, 0, 0); g2.putImageData(b2, 0, 0);
  const t1 = new THREE.CanvasTexture(c1), t2 = new THREE.CanvasTexture(c2); t1.colorSpace = t2.colorSpace = THREE.SRGBColorSpace; t1.anisotropy = 4;
  const pts = []; for (let i = 0; i <= 400; i++) { const u = u0 + (u1 - u0) * i / 400; pts.push(new THREE.Vector2(u, topFn(u))); }
  pts.push(new THREE.Vector2(u1, UNTEN), new THREE.Vector2(u0, UNTEN));
  const geo = new THREE.ShapeGeometry(new THREE.Shape(pts)), P = geo.attributes.position, uv = [];
  for (let i = 0; i < P.count; i++) uv.push((P.getX(i) - u0) / (u1 - u0), (P.getY(i) - UNTEN) / (ymax - UNTEN));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t1, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.95 }));
}

function landschaft(wurzel, st, schild, anim) {
  const zf = zufall(21);
  // Schnittflächen: vorne (durch den Vulkan), hinten, links, rechts
  const vorne = flaeche(-BX, BX, u => hoehe(u, 0), (u, y, t) => schnittFarbe(u, y, t, true), 1100); wurzel.add(vorne);
  const hinten = flaeche(-BX, BX, u => hoehe(-u, -BZ), (u, y, t) => schnittFarbe(-u, y, t, false), 500); hinten.rotation.y = Math.PI; hinten.position.z = -BZ; wurzel.add(hinten);
  const links = flaeche(-BZ, 0, u => hoehe(-BX, u), (u, y, t) => schnittFarbe(-BX, y, t, false), 220); links.rotation.y = -Math.PI / 2; links.position.x = -BX; wurzel.add(links);
  const rechts = flaeche(0, BZ, u => hoehe(BX, -u), (u, y, t) => schnittFarbe(BX, y, t, false), 220); rechts.rotation.y = Math.PI / 2; rechts.position.x = BX; wurzel.add(rechts);
  const glut = [vorne, hinten, links, rechts].map(m => m.material);
  // Oberfläche
  {
    const geo = new THREE.PlaneGeometry(2 * BX, BZ, 300, 80); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -BZ / 2);
    const P = geo.attributes.position, col = [], c = new THREE.Color(), e = 0.08;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i), h = hoehe(x, z); P.setY(i, h);
      const hang = Math.hypot(hoehe(x + e, z) - hoehe(x - e, z), hoehe(x, z + e) - hoehe(x, z - e)) / (2 * e), n = fbm(x * 0.9, z * 0.9, 7);
      if (h < -0.04) { const delta = Math.exp(-(((x - KUESTE - 1.2) / 1.6) ** 2 + ((z - flussZ(KUESTE)) / 1.8) ** 2)); c.setRGB(0.66, 0.6, 0.46).lerp(new THREE.Color(0.86, 0.78, 0.58), delta * 0.8).multiplyScalar(1 + h * 0.12); }
      else if (h < 0.16 && x > KUESTE - 1.8) c.setRGB(0.87, 0.79, 0.58);
      else if (kegel(x, z) > 0.2) c.setRGB(0.24, 0.22, 0.23).lerp(new THREE.Color(0.36, 0.27, 0.22), n);
      else if (h > 3.35 && hang < 1.4) c.setRGB(0.95, 0.96, 0.98);
      else if (hang > 0.95 || h > 2.4) c.setRGB(0.47, 0.45, 0.44).lerp(new THREE.Color(0.6, 0.57, 0.53), n);
      else c.setRGB(0.36, 0.55, 0.24).lerp(new THREE.Color(0.24, 0.41, 0.17), n);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    wurzel.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })));
  }
  // Fluss als Band, Meer
  const flussPts = []; for (let i = 0; i <= 120; i++) { const x = -7.4 + (KUESTE + 0.6 + 7.4) * i / 120; flussPts.push(V(x, hoehe(x, flussZ(x)) + 0.05, flussZ(x))); }
  {
    const pos = [], idx = []; flussPts.forEach((p, i) => { const b = 0.14 + 0.14 * i / 120, q = flussPts[Math.min(i + 1, 120)].clone().sub(flussPts[Math.max(i - 1, 0)]).normalize(), s = V(-q.z, 0, q.x).multiplyScalar(b); pos.push(p.x + s.x, p.y, p.z + s.z, p.x - s.x, p.y, p.z - s.z); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    wurzel.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25, side: THREE.DoubleSide })));
  }
  const wasserM = new THREE.MeshStandardMaterial({ color: 0x2f7fd8, transparent: true, opacity: 0.5, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(BX - 1, BZ), wasserM); m.rotation.x = -Math.PI / 2; m.position.set((BX + 1) / 2, 0, -BZ / 2); wurzel.add(m); }
  const wasserWand = (u0, u1, bodenFn) => { const pts = []; for (let i = 0; i <= 100; i++) { const u = u0 + (u1 - u0) * i / 100; pts.push(new THREE.Vector2(u, Math.min(0, bodenFn(u)))); } pts.push(new THREE.Vector2(u1, 0), new THREE.Vector2(u0, 0)); return new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), wasserM); };
  { const w = wasserWand(KUESTE - 0.5, BX, u => hoehe(u, 0)); w.position.z = 0.01; wurzel.add(w); const r = wasserWand(0, BZ, u => hoehe(BX, -u)); r.rotation.y = Math.PI / 2; r.position.x = BX + 0.01; wurzel.add(r); }
  // Bäume, Gesteinsschutt
  {
    const baum = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.7, 7), new THREE.MeshStandardMaterial({ color: 0x24532a, roughness: 0.9 }), 220), o = new THREE.Object3D(); let n = 0;
    for (let k = 0; k < 2000 && n < 220; k++) { const x = -8 + zf() * (KUESTE - 1.4 + 8), z = -BZ + 0.2 + zf() * (BZ - 0.4), h = hoehe(x, z);
      if (Math.abs(z - flussZ(x)) < 0.6 || kegel(x, z) > 0 || Math.hypot(x - VX, z) < 2.9 || h > 1.9 || h < 0.1) continue;
      o.position.set(x, h + 0.3, z); o.scale.setScalar(0.7 + zf() * 0.6); o.updateMatrix(); baum.setMatrixAt(n++, o.matrix); }
    baum.count = n; wurzel.add(baum);
    const schutt = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.1), new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 1 }), 70); n = 0;
    for (let k = 0; k < 70; k++) { const x = -7.3 + zf() * 2.6, z = flussZ(x) + (zf() - 0.5) * 2.2; o.position.set(x, hoehe(x, z) + 0.03, z); o.scale.setScalar(0.5 + zf() * 1.3); o.rotation.set(zf() * 3, zf() * 3, 0); o.updateMatrix(); schutt.setMatrixAt(n++, o.matrix); }
    wurzel.add(schutt);
  }
  // Vorgänge als Pfeile
  const auf = (x, z, d) => V(x, hoehe(x, z) + d, z), Z = 0.35;
  const pfeile = [
    [1, FARBE.exogen, [-9.6, -8.6, -7.6, -6.6].map((x, i) => auf(x, -1.0 - i * 0.5, 0.5))],
    [2, FARBE.exogen, [-6, -4, -2, 0, KUESTE - 0.3].map(x => auf(x, flussZ(x), 0.6))],
    [3, FARBE.exogen, [V(KUESTE + 0.3, 0.55, flussZ(KUESTE)), V(KUESTE + 2.0, -0.35, -2.7), auf(KUESTE + 3.4, -2.2, 0.3)]],
    [4, FARBE.verfestigung, [V(7.6, -1.9, Z), V(7.7, -3.0, Z), V(7.6, -4.1, Z)]],
    [5, FARBE.meta, [V(7.6, -4.6, Z), V(7.7, -5.8, Z), V(7.6, -6.9, Z)]],
    [6, FARBE.schmelz, [V(7.2, -7.1, Z), V(6.3, -7.9, Z), V(5.0, -8.4, Z)]],
    [7, FARBE.aufstieg, [V(-3.6, -8.4, Z), V(-6.4, -7.6, Z), V(-7.6, -6.4, Z)]],
    [7, FARBE.aufstieg, [V(0.6, -8.4, Z), V(-0.5, -7.0, Z), V(-0.9, -5.9, Z)]],
    [8, FARBE.hebung, [V(-11.9, -4.0, Z), V(-12.0, -2.0, Z), V(-11.9, 0.0, Z)]],
    [8, FARBE.hebung, [V(-5.4, -3.2, Z), V(-5.5, -1.4, Z), V(-5.4, 0.4, Z)]],
  ].map(([s, f, pts]) => { const p = pfeilBahn(pts, f, 0.13); p.userData.station = s; wurzel.add(p); return p; });
  // Beschriftung
  schild('1 Verwitterung', auf(-8.6, -1.5, 0.6), V(-8.2, 6.4, -1));
  schild('2 Abtragung und\nTransport (Fluss)', auf(-2, flussZ(-2), 0.7), V(3.0, 5.6, -3));
  schild('3 Ablagerung\nim Meer', V(KUESTE + 2.0, -0.3, -2.7), V(8.6, 3.9, -2));
  schild('4 Verfestigung', V(7.7, -3.0, Z), V(11.2, -2.6, 1));
  schild('5 Metamorphose\n(Druck und Hitze)', V(7.7, -5.8, Z), V(11.2, -5.4, 1));
  schild('6 Aufschmelzen', V(6.3, -7.9, Z), V(11.2, -8.6, 1));
  schild('7 Erstarrung in der Tiefe:\nGranit (Tiefengestein)', V(-8.3, -4.7, 0.05), V(-8.6, -10.4, 1));
  schild('7 Erstarrung an der Oberfläche:\nBasalt (Ergussgestein)', V(VX + 0.4, 1.2, 0.05), V(-1.8, 8.0, 1));
  schild('8 Hebung', V(-12.0, -2.0, Z), V(-14.6, -3.0, 1));
  schild('Magma', V(-1, -8.6, 0.05), V(2.0, -10.4, 1));
  schild('Sediment (Sand, Schlamm)', V(5.5, hoehe(5.5, 0) - 0.1, 0.05), V(12.4, 1.6, 1));
  schild('Sedimentgestein\n(Sandstein, Kalkstein, Tonstein)', V(4.5, -2.5, 0.05), V(0.2, -2.9, 1.5));
  schild('metamorphes Gestein\n(Gneis)', V(4.5, -5.6, 0.05), V(1.8, -6.6, 1.5));
  schild('Granit, durch Hebung\nan die Oberfläche gelangt', V(-11, 1.8, 0.05), V(-15.2, 4.6, 1));
  // Reise eines Steinchens (geschlossene Bahn, jeder Abschnitt gleich lang in der Zeit)
  const fz = flussZ, K = [
    [auf(-9.5, -1, 0.22), 1], [auf(-8.2, -1.8, 0.22), 1], [auf(-6.8, fz(-6.8), 0.16), 1],
    [auf(-4, fz(-4), 0.14), 2], [auf(-1, fz(-1), 0.12), 2], [V(KUESTE, 0.08, fz(KUESTE)), 2],
    [V(KUESTE + 1.6, -0.5, -2.8), 3], [auf(KUESTE + 3.4, -1.6, 0.18), 3], [auf(7.2, -0.5, 0.15), 3],
    [V(7.2, -2.2, 0.25), 4], [V(7.2, -3.9, 0.25), 4],
    [V(7.2, -5.7, 0.25), 5], [V(6.6, -7.0, 0.25), 5],
    [V(5.2, -8.3, 0.25), 6], [V(1.5, -8.6, 0.25), 6], [V(-3.5, -8.4, 0.25), 6],
    [V(-6.8, -7.4, 0.25), 7], [V(-8.0, -5.6, 0.25), 7], [V(-8.4, -4.5, 0.25), 7],
    [V(-9.8, -2.5, 0.25), 8], [V(-11.0, 0.0, 0.25), 8], [auf(-11, 0, 0.22).setZ(0.2), 8], [auf(-10.3, -0.5, 0.22), 8],
  ];
  const bahn = new THREE.CatmullRomCurve3(K.map(k => k[0]), true), N = K.length, DAUER = N * 1.8;
  const korn = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); korn.renderOrder = 8; wurzel.add(korn);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15, depthTest: false, transparent: true, side: THREE.DoubleSide })); ring.renderOrder = 9; wurzel.add(ring);
  const spurG = new THREE.BufferGeometry(); spurG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(40 * 3), 3));
  const spur = new THREE.Line(spurG, new THREE.LineBasicMaterial({ color: 0xfacc15, depthTest: false, transparent: true, opacity: 0.8 })); spur.renderOrder = 9; wurzel.add(spur);
  const KORNFARBE = [0, 0xa8a29e, 0xd9b77a, 0xd9b77a, 0xa16207, 0x7c6a9e, 0xff6a00, 0xe0a8a0, 0xe0a8a0];
  const phase = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true })); phase.renderOrder = 12; phase.position.set(0, 10.2, 1); wurzel.add(phase);
  let letzte = -1;
  const startT = s => { const i = K.findIndex(k => k[1] === s); return (i + (s === 6 ? 1 : 0.5)) / N; };
  const zeigeKorn = u => {
    u = ((u % 1) + 1) % 1; const p = bahn.getPoint(u), s = K[Math.floor(u * N) % N][1];
    korn.position.copy(p); ring.position.copy(p); ring.quaternion.copy(new THREE.Quaternion());
    korn.material.color.setHex(KORNFARBE[s]); korn.material.emissive.setHex(s === 6 ? 0xff4400 : 0); korn.scale.setScalar(s <= 3 ? 0.75 : 1);
    const a = spurG.attributes.position; for (let i = 0; i < 40; i++) { const q = bahn.getPoint(((u - i * 0.0012) % 1 + 1) % 1); a.setXYZ(i, q.x, q.y, q.z); } a.needsUpdate = true;
    for (const pf of pfeile) { const an = pf.userData.station === s; pf.userData.mat.opacity = an ? 1 : 0.3; pf.userData.mat.emissiveIntensity = an ? 0.45 : 0.1; }
    if (s !== letzte) { letzte = s; const t = textSprite(TEXTE[s], '#111827', 0.55); if (phase.material.map) phase.material.map.dispose(); phase.material.map = t.material.map; phase.scale.copy(t.scale); phase.material.needsUpdate = true; }
  };
  const mitKorn = st.bewegung || st.station > 0;
  korn.visible = ring.visible = spur.visible = mitKorn; phase.visible = mitKorn && st.beschriftung;
  if (st.station > 0) zeigeKorn(startT(st.station));
  // Bewegung: Fluss, Schwebstoffe im Meer, Rauch, glühendes Magma
  const flussK = new THREE.CatmullRomCurve3(flussPts);
  const tropfen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xdbeafe }), 50), o = new THREE.Object3D(); wurzel.add(tropfen);
  const schweb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshStandardMaterial({ color: 0xc9a66b }), 40); wurzel.add(schweb);
  const rauch = []; for (let i = 0; i < 9; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshStandardMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.7, roughness: 1 })); wurzel.add(k); rauch.push(k); }
  const ph = Array.from({ length: 40 }, () => [zf(), zf(), zf()]);
  const bewege = t => {
    for (let i = 0; i < 50; i++) { const u = (i / 50 + t * 0.05) % 1, p = flussK.getPoint(u); o.position.set(p.x, p.y + 0.03, p.z + 0.1 * Math.sin(i * 7)); o.updateMatrix(); tropfen.setMatrixAt(i, o.matrix); } tropfen.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 40; i++) { const [a, b, c] = ph[i], u = (t * 0.08 + a) % 1, x = KUESTE + 0.2 + u * (2 + 4 * b), z = fz(KUESTE) + (c - 0.5) * 3 * u, boden = hoehe(x, z); o.position.set(x, Math.max(boden + 0.05, -u * 1.9 * (0.6 + b)), z); o.updateMatrix(); schweb.setMatrixAt(i, o.matrix); } schweb.instanceMatrix.needsUpdate = true;
    rauch.forEach((k, i) => { const u = (t * 0.12 + i / 9) % 1; k.position.set(VX + u * 1.2 + 0.2 * Math.sin(i), kegel(VX, 0) + 0.3 + u * 3.2, -0.4 - u * 0.6); k.scale.setScalar(0.5 + u * 1.6); k.material.opacity = 0.7 * (1 - u); });
    for (const m of glut) m.emissiveIntensity = 0.5 + 0.15 * Math.sin(t * 2.2);
  };
  tropfen.visible = schweb.visible = st.bewegung; for (const k of rauch) k.visible = st.bewegung;
  if (st.bewegung) bewege(0);
  anim.push((t, dt) => { if (!st.bewegung) return; bewege(t); zeigeKorn((st.station > 0 ? startT(st.station) : 0) + t / DAUER); });
  if (!mitKorn) for (const pf of pfeile) pf.userData.mat.opacity = 1;
  // Maßstabshinweis
  if (st.beschriftung) { const t = textSprite('Blockbild, nicht maßstäblich · die Vorgänge dauern Millionen Jahre', '#334155', 0.42); t.position.set(0, UNTEN - 2.2, 1); wurzel.add(t); }
  wurzel.position.y = 1.6;
  return { radius: 15 };
}

// ===================== Kreislauf-Schema =====================
function magmaKugel(r = 1) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), b = g.createImageData(256, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 256; i++) { const th = (j + 0.5) / 128 * Math.PI, ph = (i + 0.5) / 256 * 2 * Math.PI, x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th), n = fbm(x * 3, y * 3, z * 3), o = 4 * (j * 256 + i);
    const q = Math.min(1, Math.max(0, (n - 0.3) * 2.2)), kr = rauschen(x * 7, y * 7, z * 7) > 0.74; b.data[o] = kr ? 110 : 255; b.data[o + 1] = kr ? 30 : 60 + 170 * q; b.data[o + 2] = kr ? 12 : 10 + 70 * q * q; b.data[o + 3] = 255; }
  g.putImageData(b, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(r, 64, 48), P = geo.attributes.position, d = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); const f = 1 + 0.18 * (fbm(d.x * 1.5, d.y * 1.5, d.z * 1.5) - 0.5); P.setXYZ(i, d.x * f * r * 1.2, d.y * f * r * 0.85, d.z * f * r); }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.6 }));
}
function sedimentHaufen() {
  const zf = zufall(3), n = 260, m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.11, 1), new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), o = new THREE.Object3D(), c = new THREE.Color();
  const farben = [0xd6b98c, 0xc9a66b, 0xe3cfa4, 0x9a8f84, 0xb59a74, 0x7d746c];
  for (let i = 0; i < n; i++) { const r = Math.sqrt(zf()) * 1.3, w = zf() * Math.PI * 2, y = -0.6 + (1.3 - r) * 0.8 * zf() ** 0.3; o.position.set(Math.cos(w) * r, y, Math.sin(w) * r); o.scale.setScalar(0.6 + zf() * (i < 30 ? 2.6 : 0.9)); o.rotation.set(zf() * 3, zf() * 3, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(farben[Math.floor(zf() * farben.length)])); }
  return m;
}
function schema(wurzel, st, schild, anim) {
  const R = 5.4, pos = w => V(Math.cos(w * Math.PI / 180) * R, Math.sin(w * Math.PI / 180) * R, 0);
  const S = { magma: 270, magmatit: 198, sediment: 126, sedimentit: 54, meta: 342 };
  { const m = magmaKugel(1.0); m.position.copy(pos(S.magma)); wurzel.add(m); anim.push(t => { m.material.emissiveIntensity = 0.6 + 0.2 * Math.sin(t * 2.5); m.rotation.y = t * 0.2; }); }
  { const a = stein('granit', 0.62, 2), b = stein('basalt', 0.55, 3); a.position.copy(pos(S.magmatit)).add(V(-0.55, 0.35, 0)); b.position.copy(pos(S.magmatit)).add(V(0.6, -0.45, 0.3)); wurzel.add(a, b); }
  { const h = sedimentHaufen(); h.position.copy(pos(S.sediment)).add(V(0, 0.1, 0)); h.rotation.x = 0.5; wurzel.add(h); }
  { const a = stein('sandstein', 0.65, 4), b = stein('kalkstein', 0.55, 5); a.position.copy(pos(S.sedimentit)).add(V(-0.5, 0.35, 0)); b.position.copy(pos(S.sedimentit)).add(V(0.6, -0.45, 0.3)); wurzel.add(a, b); }
  { const a = stein('gneis', 0.65, 6), b = stein('marmor', 0.55, 7); a.position.copy(pos(S.meta)).add(V(-0.5, 0.35, 0)); b.position.copy(pos(S.meta)).add(V(0.6, -0.45, 0.3)); wurzel.add(a, b); }
  const bogen = (w1, w2, rr = R) => { const pts = []; for (let i = 0; i <= 12; i++) { const w = (w1 + (w2 - w1) * i / 12) * Math.PI / 180; pts.push(V(Math.cos(w) * rr, Math.sin(w) * rr, -0.2)); } return pts; };
  const haupt = [
    [S.magma, S.magmatit + 360 - 360, FARBE.aufstieg, 'Abkühlung und\nErstarrung'],
    [S.magmatit, S.sediment, FARBE.exogen, 'Verwitterung\nund Abtragung'],
    [S.sediment, S.sedimentit, FARBE.verfestigung, 'Ablagerung und\nVerfestigung'],
    [S.sedimentit, S.meta - 360, FARBE.meta, 'Druck und Hitze\n(Metamorphose)'],
    [S.meta - 360, S.magma - 360, FARBE.schmelz, 'Aufschmelzen'],
  ];
  const bahnen = [];
  for (const [a, b, f, txt] of haupt) {
    const w1 = a + (b < a ? -24 : 24), w2 = b + (b < a ? 24 : -24); const p = pfeilBahn(bogen(w1, w2, R + 0.15), f, 0.14); wurzel.add(p); bahnen.push(p.userData.kurve);
    const wm = (a + b) / 2 * Math.PI / 180; schild(txt, V(Math.cos(wm) * (R + 0.15), Math.sin(wm) * (R + 0.15), 0), V(Math.cos(wm) * (R + 2.6), Math.sin(wm) * (R + 2.3), 0.5));
  }
  const kurz = [
    [S.magmatit, S.meta, FARBE.meta, V(0, -1.4, 0.2), 'Druck und Hitze'],
    [S.meta, S.sediment, FARBE.exogen, V(0.6, 0.9, 0.2), 'Hebung und\nVerwitterung'],
  ];
  for (const [a, b, f, mitte, txt] of kurz) {
    const p1 = pos(a).multiplyScalar(0.72), p2 = pos(b).multiplyScalar(0.72); const p = pfeilBahn([p1, mitte, p2], f, 0.08); p.userData.mat.opacity = 0.85; wurzel.add(p); bahnen.push(p.userData.kurve);
    schild(txt, mitte, mitte.clone().add(V(0, -0.1, 1.2)), true);
  }
  const NAMEN = { magma: 'Magma', magmatit: 'Magmatische Gesteine\n(Granit, Basalt)', sediment: 'Sediment\n(Sand, Kies, Schlamm)', sedimentit: 'Sedimentgesteine\n(Sandstein, Kalkstein)', meta: 'Metamorphe Gesteine\n(Gneis, Marmor)' };
  for (const [k, w] of Object.entries(S)) { const p = pos(w); schild(NAMEN[k], p.clone().add(V(0, -1.0, 0.6)), p.clone().add(V(0, -1.75, 1)), true); }
  // Lichtpunkte entlang der Pfeile
  const punkte = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff7d6 }), bahnen.length * 3), o = new THREE.Object3D(); wurzel.add(punkte);
  const setze = t => { let n = 0; for (const k of bahnen) for (let i = 0; i < 3; i++) { o.position.copy(k.getPoint((t * 0.25 + i / 3) % 1)).add(V(0, 0, 0.12)); o.updateMatrix(); punkte.setMatrixAt(n++, o.matrix); } punkte.instanceMatrix.needsUpdate = true; };
  punkte.visible = st.bewegung; if (st.bewegung) setze(0);
  anim.push(t => { if (st.bewegung) setze(t); });
  wurzel.position.y = 0.4;
  return { radius: 9 };
}

// ===================== Gesteine im Vergleich =====================
function gesteine(wurzel, st, schild, anim) {
  const liste = [['granit', -6, 2.1], ['basalt', -6, -2.6], ['sandstein', 0, 2.1], ['kalkstein', 0, -2.6], ['gneis', 6, 2.1], ['marmor', 6, -2.6]];
  const steine = liste.map(([k, x, y], i) => { const m = stein(k, 1.25, i + 1); m.position.set(x, y, 0); m.rotation.set(0.25, -0.3 + i * 0.15, 0); wurzel.add(m); schild(`${GESTEIN[k].name}\n${GESTEIN[k].text}`, V(x, y - 1.0, 0.6), V(x, y - 2.15, 1.4), true); return m; });
  for (const [txt, x] of [['Magmatische Gesteine', -6], ['Sedimentgesteine', 0], ['Metamorphe Gesteine', 6]]) schild(txt, V(x, 3.4, 0), V(x, 5.6, 0), true);
  const p1 = pfeilBahn([V(-4.6, 3.3, 0.5), V(0, 4.6, 1.2), V(4.5, 3.3, 0.5)], FARBE.meta, 0.1); wurzel.add(p1);
  const p2 = pfeilBahn([V(1.9, -2.4, 0.8), V(3.0, -2.25, 1.0), V(4.1, -2.4, 0.8)], FARBE.meta, 0.1); wurzel.add(p2);
  schild('Druck und Hitze', V(0, 4.6, 1.2), V(0, 4.75, 1.6), true); schild('Druck und Hitze', V(3.0, -2.25, 1.0), V(3.0, -1.25, 1.6), true);
  anim.push((t, dt) => { if (st.bewegung) for (const m of steine) m.rotation.y += dt * 0.3; });
  wurzel.position.y = -0.4;
  return { radius: 9.5 };
}

export function erzeuge(st) {
  const wurzel = new THREE.Group(), etik = new THREE.Group(), anim = []; wurzel.add(etik);
  const gross = st.ansicht === 'landschaft' ? 0.62 : 0.4;
  const schild = (txt, a, z, ohneLinie = false) => { const s = textSprite(txt, '#1f2937', gross); s.position.copy(z); etik.add(s); if (ohneLinie) return; const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, z]), new THREE.LineBasicMaterial({ color: 0x334155, depthTest: false })); l.renderOrder = 9; etik.add(l); };
  const bau = { landschaft, schema, gesteine }[st.ansicht](wurzel, st, schild, anim);
  etik.visible = st.beschriftung;
  const info = {
    landschaft: '<b>Der Gesteinskreislauf</b><br><i>Gesteine bleiben nicht für immer gleich. Im Gebirge zerfällt Gestein durch <b>Verwitterung</b> (Frost, Hitze, Wasser, Wurzeln). Flüsse tragen Steine, Sand und Schlamm ab und lagern sie im Meer ab. Dort wachsen die Schichten immer höher; die unteren werden zusammengepresst und zu <b>Sedimentgestein</b> verfestigt (Sandstein, Kalkstein). Sinkt das Gestein tief in die Erde, wird es durch Druck und Hitze zu <b>metamorphem Gestein</b> umgewandelt (Gneis, Marmor). Noch tiefer schmilzt es zu <b>Magma</b>. Steigt Magma auf und erstarrt langsam in der Tiefe, entsteht <b>Granit</b> (Tiefengestein); fließt es als Lava aus einem Vulkan und erstarrt schnell, entsteht <b>Basalt</b> (Ergussgestein). Bei der Gebirgsbildung werden die Gesteine gehoben – und der Kreislauf beginnt von vorn. Er dauert Millionen von Jahren.</i><br><i>Das gelbe Steinchen zeigt eine mögliche Reise durch den Kreislauf. Es gibt auch Abkürzungen, zum Beispiel kann Granit direkt verwittern.</i>',
    schema: '<b>Der Gesteinskreislauf als Schema</b><br><i>Es gibt drei große Gesteinsgruppen: <b>magmatische Gesteine</b> (aus erstarrtem Magma: Granit, Basalt), <b>Sedimentgesteine</b> (aus abgelagertem und verfestigtem Material: Sandstein, Kalkstein) und <b>metamorphe Gesteine</b> (durch Druck und Hitze umgewandelt: Gneis, Marmor). Jede Gruppe kann in jede andere übergehen. Die dicken Pfeile zeigen den „großen“ Kreislauf, die dünnen Pfeile Abkürzungen: Granit kann durch Druck und Hitze direkt zu Gneis werden, und jedes Gestein kann nach einer Hebung an der Oberfläche wieder verwittern.</i>',
    gesteine: '<b>Sechs wichtige Gesteine</b><br><i>Man erkennt an einem Gestein, wie es entstanden ist. <b>Granit</b> hat große, gut sichtbare Kristalle, weil das Magma tief in der Erde sehr langsam abkühlte. <b>Basalt</b> ist dunkel und feinkörnig, weil die Lava an der Oberfläche schnell erstarrte – oft sieht man Löcher von Gasblasen. <b>Sandstein</b> besteht aus verkitteten Sandkörnern, <b>Kalkstein</b> aus Kalkschalen von Meerestieren und enthält oft Fossilien. Durch Druck und Hitze wird aus Granit <b>Gneis</b> mit seinen Streifen und aus Kalkstein glitzernder <b>Marmor</b>.</i>',
  }[st.ansicht];
  let t = 0;
  return {
    objekt: wurzel, radius: bau.radius, titel: `Gesteinskreislauf – ${ANSICHTEN[st.ansicht]}`, info,
    update: dt => { dt = Math.min(dt, 0.1); t += dt; for (const f of anim) f(t, dt); },
  };
}
export const entsorge = entsorgeObj;
export function ausUrl(p) { const st = standard(); if (ANSICHTEN[p.get('v')]) st.ansicht = p.get('v'); const s = +p.get('s'); if (s >= 0 && s <= 8) st.station = s; if (p.get('b') === '1') st.beschriftung = true; if (p.get('a') === '1') st.bewegung = true; return st; }
export const zuUrl = st => `&v=${st.ansicht}&s=${st.station}`;
export function bedienung(ort, st, neu) {
  stil(); ort.innerHTML = '';
  const s = document.createElement('select'); for (const [k, v] of Object.entries(ANSICHTEN)) s.add(new Option(v, k)); ort.appendChild(s);
  const sS = document.createElement('select'); STATIONEN.forEach((n, i) => sS.add(new Option(n, i))); ort.appendChild(sS);
  const knopf = t => { const b = document.createElement('button'); b.textContent = t; ort.appendChild(b); return b; };
  const bB = knopf('Bewegung'), bS = knopf('Beschriftung');
  const auff = () => { s.value = st.ansicht; sS.value = st.station; sS.hidden = st.ansicht !== 'landschaft'; bB.classList.toggle('on', st.bewegung); bS.classList.toggle('on', st.beschriftung); };
  s.onchange = () => { st.ansicht = s.value; auff(); neu(); };
  sS.onchange = () => { st.station = +sS.value; auff(); neu(); };
  bB.onclick = () => { st.bewegung = !st.bewegung; auff(); neu(); };
  bS.onclick = () => { st.beschriftung = !st.beschriftung; auff(); neu(); };
  auff();
}
