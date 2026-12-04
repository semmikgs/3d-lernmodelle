// Generator „Körper und Netze“ (Mathematik): Würfel, Quader, Prismen, Pyramide, Zylinder, Kegel mit veränderbaren Maßen.
// Das Netz liegt auf Karopapier (1 Kästchen = 1 cm) und faltet sich zum Körper: ebene Flächen klappen an ihren Kanten
// (Gruppen-Hierarchie, jede Fläche dreht um ihre Scharnierkante), Mantel von Zylinder und Kegel rollen sich auf.
// Zusätzlich: die 11 Würfelnetze und drei Figuren, die kein Würfelnetz sind (nach dem Falten liegen Flächen doppelt).
import * as THREE from 'three';
import { textSprite, entsorge as entsorgeObj, stil, zahlKnopf } from './hilfen.js';

export const KOERPER = {
  wuerfel: { name: 'Würfel', masse: ['a'] },
  quader: { name: 'Quader', masse: ['a', 'b', 'c'] },
  prisma3: { name: 'Dreiseitiges Prisma', masse: ['a', 'h'] },
  prisma6: { name: 'Sechsseitiges Prisma', masse: ['a', 'h'] },
  pyramide: { name: 'Quadratische Pyramide', masse: ['a', 'h'] },
  zylinder: { name: 'Zylinder', masse: ['r', 'h'] },
  kegel: { name: 'Kegel', masse: ['r', 'h'] },
};
export const ANSICHTEN = { koerper: 'Körper und ihre Netze', wuerfelnetze: 'Die 11 Würfelnetze' };
export const ZUSTAENDE = { netz: 'Netz', halb: 'halb gefaltet', koerper: 'Körper' };
const MASSNAME = { a: 'a', b: 'b', c: 'c', h: 'h', r: 'r' };
// Würfelnetze als Kästchen [Spalte, Zeile]; die letzten drei sind keine Würfelnetze
const NETZE = [
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
];
export const standard = () => ({ ansicht: 'koerper', koerper: 'quader', zustand: 'netz', netz: 1, a: 5, b: 3, c: 2, h: 5, r: 2, bewegung: false, beschriftung: false });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glatt = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const zahl = (x, n = 2) => (+x.toFixed(n)).toLocaleString('de-DE');
const S = 0.5;                                                                   // Einheiten pro cm

// Karopapier-Textur (1 Kachel = 1 cm), wird über die Materialfarbe eingefärbt
let karo = null;
function karoTex() {
  if (karo) return karo;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32); g.stroke();
  karo = new THREE.CanvasTexture(c); karo.wrapS = karo.wrapT = THREE.RepeatWrapping; karo.colorSpace = THREE.SRGBColorSpace; karo.anisotropy = 8;
  return karo;
}
const flMat = farbe => new THREE.MeshStandardMaterial({ color: farbe, map: karoTex(), emissive: farbe, emissiveMap: karoTex(), emissiveIntensity: 0.38, roughness: 0.75, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const FARBE = { G: 0x7cb8ff, D: 0x7cb8ff, M: 0xffb86b };
const kantenMat = new THREE.LineBasicMaterial({ color: 0x1f2937 });

// ---------- ebene Netze: Flächen mit Eltern und Scharnier ----------
function prismaNetz(basis, h) {
  const n = basis.length, cx = basis.reduce((s, p) => s + p[0], 0) / n, cz = basis.reduce((s, p) => s + p[1], 0) / n;
  const F = [{ pts: basis, eltern: -1, typ: 'G' }];
  const aussen = (A, B) => { const mx = (A[0] + B[0]) / 2 - cx, mz = (A[1] + B[1]) / 2 - cz, dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz); let nx = -dz / l, nz = dx / l; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; } return [nx, nz]; };
  for (let k = 0; k < n; k++) { const A = basis[k], B = basis[(k + 1) % n], [nx, nz] = aussen(A, B);
    F.push({ pts: [A, B, [B[0] + nx * h, B[1] + nz * h], [A[0] + nx * h, A[1] + nz * h]], eltern: 0, scharnier: [A, B], winkel: Math.PI / 2, typ: 'M' }); }
  // Deckfläche: Grundfläche an Kante 0 gespiegelt und ans Ende des ersten Rechtecks gesetzt
  const A = basis[0], B = basis[1], [nx, nz] = aussen(A, B), dx = B[0] - A[0], dz = B[1] - A[1], l2 = dx * dx + dz * dz;
  const spiegel = p => { const t = ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / l2, fx = A[0] + t * dx, fz = A[1] + t * dz; return [2 * fx - p[0] + nx * h, 2 * fz - p[1] + nz * h]; };
  F.push({ pts: basis.map(spiegel), eltern: 1, scharnier: [[A[0] + nx * h, A[1] + nz * h], [B[0] + nx * h, B[1] + nz * h]], winkel: Math.PI / 2, typ: 'D' });
  return F;
}
function vieleck(n, a) { const R = a / (2 * Math.sin(Math.PI / n)), o = -Math.PI / 2 - Math.PI / n; return Array.from({ length: n }, (_, k) => [R * Math.cos(o + 2 * Math.PI * k / n), R * Math.sin(o + 2 * Math.PI * k / n)]); }
function pyramidenNetz(a, h) {
  const B = [[-a / 2, -a / 2], [a / 2, -a / 2], [a / 2, a / 2], [-a / 2, a / 2]], hs = Math.hypot(h, a / 2), w = Math.PI - Math.atan2(h, a / 2);
  const F = [{ pts: B, eltern: -1, typ: 'G' }];
  for (let k = 0; k < 4; k++) { const P = B[k], Q = B[(k + 1) % 4], mx = (P[0] + Q[0]) / 2, mz = (P[1] + Q[1]) / 2, l = Math.hypot(mx, mz);
    F.push({ pts: [P, Q, [mx + mx / l * hs, mz + mz / l * hs]], eltern: 0, scharnier: [P, Q], winkel: w, typ: 'M' }); }
  return F;
}
function wuerfelNetz(zellen, a) {
  const key = (c, r) => c + ',' + r, da = new Map(zellen.map((z, i) => [key(...z), i]));
  const nachb = i => { const [c, r] = zellen[i]; return [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].map(z => da.get(key(...z))).filter(j => j !== undefined); };
  let wurzel = 0, best = -1; zellen.forEach((_, i) => { if (nachb(i).length > best) { best = nachb(i).length; wurzel = i; } });
  const F = [], idx = new Map(), q = [wurzel], quad = ([c, r]) => [[c * a, r * a], [(c + 1) * a, r * a], [(c + 1) * a, (r + 1) * a], [c * a, (r + 1) * a]];
  idx.set(wurzel, 0); F.push({ pts: quad(zellen[wurzel]), eltern: -1, typ: 0 });
  while (q.length) { const i = q.shift(); for (const j of nachb(i)) { if (idx.has(j)) continue;
    const [c1, r1] = zellen[i], [c2, r2] = zellen[j];
    const sch = c2 > c1 ? [[c2 * a, r1 * a], [c2 * a, (r1 + 1) * a]] : c2 < c1 ? [[c1 * a, r1 * a], [c1 * a, (r1 + 1) * a]] : r2 > r1 ? [[c1 * a, r2 * a], [(c1 + 1) * a, r2 * a]] : [[c1 * a, r1 * a], [(c1 + 1) * a, r1 * a]];
    idx.set(j, F.length); F.push({ pts: quad(zellen[j]), eltern: idx.get(i), scharnier: sch, winkel: Math.PI / 2, typ: F.length }); q.push(j); } }
  return F;
}

function baueEbenesNetz(F, farbe) {
  const wurzel = new THREE.Group();
  F.forEach((f, i) => {
    const A = f.eltern < 0 ? [0, 0] : f.scharnier[0], E = f.eltern < 0 ? [0, 0] : (F[f.eltern].eltern < 0 ? [0, 0] : F[f.eltern].scharnier[0]);
    const G = new THREE.Group(), P = new THREE.Group(); G.add(P); G.position.set(A[0] - E[0], 0, A[1] - E[1]);
    const tri = THREE.ShapeUtils.triangulateShape(f.pts.map(p => new THREE.Vector2(p[0], p[1])), []), pos = [], uv = [];
    for (const p of f.pts) { pos.push(p[0] - A[0], 0, p[1] - A[1]); uv.push(p[0], p[1]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const ind = tri.map(([i, j, k]) => { const P0 = f.pts[i], P1 = f.pts[j], P2 = f.pts[k], ny = (P1[1] - P0[1]) * (P2[0] - P0[0]) - (P1[0] - P0[0]) * (P2[1] - P0[1]); return ny >= 0 ? [i, j, k] : [i, k, j]; }).flat();
    geo.setIndex(ind); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, flMat(farbe(f))); P.add(m);
    P.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(f.pts.map(p => V(p[0] - A[0], 0.004, p[1] - A[1]))), kantenMat));
    (f.eltern < 0 ? wurzel : F[f.eltern].P).add(G);
    f.G = G; f.P = P; f.A = A; f.mesh = m;
    if (f.eltern >= 0) { const B = f.scharnier[1], d = V(B[0] - A[0], 0, B[1] - A[1]).normalize(), cx = f.pts.reduce((s, p) => s + p[0], 0) / f.pts.length - A[0], cz = f.pts.reduce((s, p) => s + p[1], 0) / f.pts.length - A[1];
      f.achse = d; f.vz = Math.sign(d.z * cx - d.x * cz) || 1; }
  });
  const setze = t => { for (const f of F) if (f.eltern >= 0) f.P.quaternion.setFromAxisAngle(f.achse, f.vz * f.winkel * t); };
  const box = new THREE.Box2(); for (const f of F) for (const p of f.pts) box.expandByPoint(new THREE.Vector2(p[0], p[1]));
  return { wurzel, setze, box };
}

// ---------- Zylinder: Mantel rollt sich auf, Kreise klappen an ----------
function zylinder(r, h, farbe) {
  const L = 2 * Math.PI * r, wurzel = new THREE.Group(), NX = 96;
  const mGeo = new THREE.BufferGeometry(), pos = new Float32Array((NX + 1) * 2 * 3), uv = [], idx = [];
  for (let i = 0; i <= NX; i++) { const x = -L / 2 + L * i / NX; uv.push(x, -h / 2, x, h / 2); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); }
  mGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mGeo.setIndex(idx);
  wurzel.add(new THREE.Mesh(mGeo, flMat(farbe.M)));
  const rand = new THREE.LineSegments(new THREE.BufferGeometry(), kantenMat); wurzel.add(rand);
  const deckel = [1, -1].map(s => {
    const G = new THREE.Group(), P = new THREE.Group(); G.position.set(0, 0, s * h / 2); G.add(P); wurzel.add(G);
    const geo = new THREE.CircleGeometry(r, 72); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, s * r);
    const U = geo.attributes.position, uvc = []; for (let i = 0; i < U.count; i++) uvc.push(U.getX(i), U.getZ(i) + s * h / 2); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvc, 2));
    P.add(new THREE.Mesh(geo, flMat(farbe.G)));
    const kr = []; for (let i = 0; i <= 72; i++) { const w = i / 72 * Math.PI * 2; kr.push(V(Math.cos(w) * r, 0.004, s * r + Math.sin(w) * r)); } P.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(kr), kantenMat));
    return { P, s };
  });
  const roll = (x, k) => { if (k < 1e-4) return [x, 0]; const R = L / (2 * Math.PI * k), th = x / R; return [R * Math.sin(th), R * (1 - Math.cos(th))]; };
  const setze = t => {
    const k = glatt(t / 0.55), t2 = glatt((t - 0.5) / 0.3), t3 = glatt((t - 0.8) / 0.2);
    const lp = [];
    for (let i = 0; i <= NX; i++) { const x = -L / 2 + L * i / NX, [X, Y] = roll(x, k); pos.set([X, Y, -h / 2, X, Y, h / 2], i * 6); if (i) { const [X0, Y0] = roll(x - L / NX, k); lp.push(V(X0, Y0, -h / 2), V(X, Y, -h / 2), V(X0, Y0, h / 2), V(X, Y, h / 2)); } }
    for (const x of [-L / 2, L / 2]) { const [X, Y] = roll(x, k); lp.push(V(X, Y, -h / 2), V(X, Y, h / 2)); }
    mGeo.attributes.position.needsUpdate = true; mGeo.computeVertexNormals(); mGeo.computeBoundingSphere();
    rand.geometry.dispose(); rand.geometry = new THREE.BufferGeometry().setFromPoints(lp);
    for (const d of deckel) d.P.rotation.x = -d.s * Math.PI / 2 * t2;
    // aufstellen: Achse z → y, Boden auf y = 0
    wurzel.quaternion.setFromAxisAngle(V(1, 0, 0), -Math.PI / 2 * t3);
    const piv = V(0, r, 0), q = wurzel.quaternion; wurzel.position.copy(piv).sub(piv.clone().applyQuaternion(q)).add(V(0, (h / 2 - r) * t3, 0));
  };
  return { wurzel, setze, box: new THREE.Box2(new THREE.Vector2(-L / 2, -h / 2 - 2 * r), new THREE.Vector2(L / 2, h / 2 + 2 * r)) };
}

// ---------- Kegel: Kreisausschnitt rollt sich zum Mantel, Grundkreis klappt an ----------
function kegel(r, h, farbe) {
  const s = Math.hypot(r, h), Psi = 2 * Math.PI * r / s, wurzel = new THREE.Group(), NR = 10, NW = 96;
  const mGeo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * (NW + 1) * 3), uv = [], idx = [];
  const polar = (i, j) => [s * i / NR, -Psi / 2 + Psi * j / NW];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NW; j++) { const [rho, psi] = polar(i, j); uv.push(rho * Math.cos(psi), rho * Math.sin(psi)); if (i && j) { const a = (i - 1) * (NW + 1) + j - 1, b = a + 1, c = a + NW + 1, d = c + 1; idx.push(a, c, b, b, c, d); } }
  mGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mGeo.setIndex(idx);
  const stellen = new THREE.Group(); wurzel.add(stellen);
  stellen.add(new THREE.Mesh(mGeo, flMat(farbe.M)));
  const rand = new THREE.LineSegments(new THREE.BufferGeometry(), kantenMat); stellen.add(rand);
  const G = new THREE.Group(), P = new THREE.Group(); G.position.set(s, 0, 0); G.add(P); stellen.add(G);
  { const geo = new THREE.CircleGeometry(r, 72); geo.rotateX(-Math.PI / 2); geo.translate(r, 0, 0); const U = geo.attributes.position, uvc = []; for (let i = 0; i < U.count; i++) uvc.push(U.getX(i) + s, U.getZ(i)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvc, 2)); P.add(new THREE.Mesh(geo, flMat(farbe.G)));
    const kr = []; for (let i = 0; i <= 72; i++) { const w = i / 72 * Math.PI * 2; kr.push(V(r + Math.cos(w) * r, 0.004, Math.sin(w) * r)); } P.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(kr), kantenMat)); }
  const af = Math.asin(r / s);
  const punkt = (rho, psi, k) => { const Phi = Psi + k * (2 * Math.PI - Psi), al = Math.asin(Math.min(1, Psi / Phi)), ph = psi * Phi / Psi, ca = Math.cos(al), sa = Math.sin(al);
    const g = V(ca * ca + sa * sa * Math.cos(ph), ca * sa - sa * ca * Math.cos(ph), sa * Math.sin(ph)); return g.multiplyScalar(rho); };
  const setze = t => {
    const k = glatt(t / 0.55), t2 = glatt((t - 0.5) / 0.3), t3 = glatt((t - 0.8) / 0.2), lp = [];
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NW; j++) { const [rho, psi] = polar(i, j), p = punkt(rho, psi, k); pos.set([p.x, p.y, p.z], (i * (NW + 1) + j) * 3); }
    for (let j = 1; j <= NW; j++) { const [, p0] = polar(0, j - 1), [, p1] = polar(0, j); lp.push(punkt(s, p0, k), punkt(s, p1, k)); }
    for (const psi of [-Psi / 2, Psi / 2]) lp.push(V(0, 0, 0), punkt(s, psi, k));
    mGeo.attributes.position.needsUpdate = true; mGeo.computeVertexNormals(); mGeo.computeBoundingSphere();
    rand.geometry.dispose(); rand.geometry = new THREE.BufferGeometry().setFromPoints(lp);
    P.rotation.z = (Math.PI / 2 + af) * t2;
    // aufstellen: Achse nach unten zeigend → Spitze oben, Grundkreis auf dem Boden
    const a = V(Math.cos(af), Math.sin(af), 0), q = new THREE.Quaternion().setFromUnitVectors(a, V(0, -1, 0));
    stellen.quaternion.identity().slerp(q, t3); stellen.position.set(0, h * t3, 0);
  };
  const box = new THREE.Box2(); for (let j = 0; j <= 40; j++) { const psi = -Psi / 2 + Psi * j / 40; box.expandByPoint(new THREE.Vector2(s * Math.cos(psi), s * Math.sin(psi))); }
  box.expandByPoint(new THREE.Vector2(0, 0)); box.expandByPoint(new THREE.Vector2(s + 2 * r, r)); box.expandByPoint(new THREE.Vector2(s, -r));
  return { wurzel, setze, box };
}

// =====================================================================
export function erzeuge(st) {
  const huelle = new THREE.Group(), inhalt = new THREE.Group(); huelle.add(inhalt); inhalt.scale.setScalar(S);
  const etik = new THREE.Group(); huelle.add(etik);
  let bau, titel, info, hoeheK = 0, lab = () => {};
  const labGr = Math.max(0.55, Math.max(st.a, st.b, st.c, st.h, st.r) * 0.09);
  if (st.ansicht === 'wuerfelnetze') {
    const n = Math.min(Math.max(st.netz, 1), NETZE.length), echt = n <= 11, a = 2;
    const PAL = [0x7cb8ff, 0xffb86b, 0x86efac, 0xf9a8d4, 0xfde047, 0xc4b5fd];
    const F = wuerfelNetz(NETZE[n - 1], a); bau = baueEbenesNetz(F, f => PAL[f.typ % 6]);
    // Prüfen: liegen nach dem Falten Flächen doppelt?
    bau.setze(1); bau.wurzel.updateMatrixWorld(true);
    const mitten = F.map(f => { const c = V(0, 0, 0); f.mesh.geometry.computeBoundingBox(); f.mesh.geometry.boundingBox.getCenter(c); return f.mesh.localToWorld(c); });
    const doppelt = new Set(); mitten.forEach((p, i) => mitten.forEach((q, j) => { if (i < j && p.distanceTo(q) < 0.1) { doppelt.add(i); doppelt.add(j); } }));
    hoeheK = a;
    titel = `Würfelnetz ${n}${echt ? '' : ' – kein Würfelnetz'}`;
    if (doppelt.size) bau.doppelt = [...doppelt].map(i => F[i]);
    if (doppelt.size) {                                                          // offene Seite nach oben drehen, damit man die Lücke sieht
      const c = V(0, 0, 0); F[0].mesh.geometry.boundingBox.getCenter(c); F[0].mesh.localToWorld(c); c.y += a / 2;
      const richt = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)].find(d => !mitten.some(m => m.distanceTo(c.clone().addScaledVector(d, a / 2)) < 0.1)) || V(0, 1, 0);
      const q = new THREE.Quaternion().setFromUnitVectors(richt, V(0, 1, 0)), aussen = new THREE.Group(), dreh = new THREE.Group(), kern = bau.wurzel;
      aussen.add(dreh); dreh.add(kern); dreh.position.copy(c); kern.position.copy(c).negate();
      const setze0 = bau.setze; bau.setze = t => { setze0(t); dreh.quaternion.identity().slerp(q, glatt((t - 0.85) / 0.15)); }; bau.wurzel = aussen;
    }
    info = echt
      ? `<b>Würfelnetz ${n} von 11</b><br><i>Es gibt genau 11 verschiedene Würfelnetze (gedrehte und gespiegelte Netze zählen nicht extra). Jedes besteht aus 6 Quadraten. Falte im Kopf: Welche Flächen liegen sich am Würfel gegenüber? Tipp: Zwei Quadrate, zwischen denen in einer Reihe genau ein Quadrat liegt, werden gegenüberliegende Flächen.</i>`
      : `<b>Kein Würfelnetz</b><br><i>Auch diese Figur besteht aus 6 Quadraten. Beim Falten liegen aber zwei Flächen übereinander (rot), und eine Seite des Würfels bleibt offen. ${n === 14 ? 'Ein Würfelnetz enthält nie 2 × 2 Quadrate in einem Block.' : 'Ein Würfelnetz hat nie mehr als 4 Quadrate in einer Reihe.'}</i>`;
  } else {
    const K = KOERPER[st.koerper], { a, b, c, h, r } = st;
    if (st.koerper === 'zylinder') bau = zylinder(r, h, FARBE);
    else if (st.koerper === 'kegel') bau = kegel(r, h, FARBE);
    else {
      const F = st.koerper === 'wuerfel' ? prismaNetz([[0, 0], [a, 0], [a, a], [0, a]], a) : st.koerper === 'quader' ? prismaNetz([[0, 0], [a, 0], [a, b], [0, b]], c)
        : st.koerper === 'prisma3' ? prismaNetz(vieleck(3, a), h) : st.koerper === 'prisma6' ? prismaNetz(vieleck(6, a), h) : pyramidenNetz(a, h);
      bau = baueEbenesNetz(F, f => FARBE[f.typ]);
      // Beschriftung an Flächen (klappt mit)
      lab = (i, txt, p, farbe = '#1f2937', bg) => { const f = F[i], s = textSprite(txt, farbe, labGr, bg); s.position.set(p[0] - f.A[0], 0.35, p[1] - f.A[1]); f.P.add(s); };
      if (st.beschriftung) {
        const mitte = f => [f.pts.reduce((s, p) => s + p[0], 0) / f.pts.length, f.pts.reduce((s, p) => s + p[1], 0) / f.pts.length];
        const kante = (f, k, txt) => { const P = f.pts[k], Q = f.pts[(k + 1) % f.pts.length], m = mitte(f), x = (P[0] + Q[0]) / 2, z = (P[1] + Q[1]) / 2; lab(F.indexOf(f), txt, [x + (m[0] - x) * 0.22, z + (m[1] - z) * 0.22]); };
        F.forEach((f, i) => lab(i, f.typ === 'G' ? 'Grundfläche' : f.typ === 'D' ? 'Deckfläche' : st.koerper === 'pyramide' ? 'Seitenfläche' : 'Seitenfläche', mitte(f), '#334155', 'rgba(255,255,255,0.7)'));
        const G = F[0], H1 = F[1];
        if (st.koerper === 'quader') { kante(G, 0, `a = ${a} cm`); kante(G, 1, `b = ${b} cm`); kante(H1, 1, `c = ${c} cm`); }
        else if (st.koerper === 'wuerfel') kante(G, 0, `a = ${a} cm`);
        else if (st.koerper === 'pyramide') { kante(G, 1, `a = ${a} cm`); kante(H1, 1, `hₛ = ${zahl(Math.hypot(h, a / 2), 1)} cm`); }
        else { kante(G, 1, `a = ${a} cm`); kante(H1, 1, `h = ${h} cm`); }
      }
    }
    if (st.beschriftung && (st.koerper === 'zylinder' || st.koerper === 'kegel')) {
      const t = textSprite(st.koerper === 'zylinder' ? `r = ${r} cm · h = ${h} cm\nMantel: ${zahl(2 * Math.PI * r, 1)} cm × ${h} cm` : `r = ${r} cm · h = ${h} cm · s = ${zahl(Math.hypot(r, h), 1)} cm\nKreisausschnitt: ${zahl(360 * r / Math.hypot(r, h), 0)}°`, '#1f2937', 0.45);
      t.position.set(0, Math.max(h, 2 * r) * S + 1.2, 0); etik.add(t);
    }
    hoeheK = st.koerper === 'zylinder' ? h : st.koerper === 'kegel' ? h : st.koerper === 'quader' ? c : st.koerper === 'wuerfel' ? a : h;
    // Kennzahlen
    const pi = Math.PI, z1 = x => zahl(x, 1);
    const D = {
      wuerfel: [8, 12, 6, `O = 6 · a² = 6 · ${a}² = <b>${z1(6 * a * a)} cm²</b>`, `V = a³ = ${a}³ = <b>${z1(a ** 3)} cm³</b>`, 'Alle 6 Flächen sind gleich große Quadrate, alle 12 Kanten sind gleich lang.'],
      quader: [8, 12, 6, `O = 2 · (a·b + a·c + b·c) = 2 · (${a * b} + ${a * c} + ${b * c}) = <b>${z1(2 * (a * b + a * c + b * c))} cm²</b>`, `V = a · b · c = ${a} · ${b} · ${c} = <b>${z1(a * b * c)} cm³</b>`, 'Gegenüberliegende Flächen sind gleich große Rechtecke. Je 4 Kanten sind gleich lang.'],
      prisma3: [6, 9, 5, `G = √3/4 · a² ≈ ${z1(Math.sqrt(3) / 4 * a * a)} cm² · O = 2 · G + 3 · a · h ≈ <b>${z1(Math.sqrt(3) / 2 * a * a + 3 * a * h)} cm²</b>`, `V = G · h ≈ <b>${z1(Math.sqrt(3) / 4 * a * a * h)} cm³</b>`, 'Grund- und Deckfläche sind gleichseitige Dreiecke, die Seitenflächen Rechtecke.'],
      prisma6: [12, 18, 8, `G = 3·√3/2 · a² ≈ ${z1(3 * Math.sqrt(3) / 2 * a * a)} cm² · O = 2 · G + 6 · a · h ≈ <b>${z1(3 * Math.sqrt(3) * a * a + 6 * a * h)} cm²</b>`, `V = G · h ≈ <b>${z1(3 * Math.sqrt(3) / 2 * a * a * h)} cm³</b>`, 'Grund- und Deckfläche sind regelmäßige Sechsecke, die Seitenflächen Rechtecke.'],
      pyramide: [5, 8, 5, `hₛ = √(h² + (a/2)²) ≈ ${z1(Math.hypot(h, a / 2))} cm · O = a² + 2 · a · hₛ ≈ <b>${z1(a * a + 2 * a * Math.hypot(h, a / 2))} cm²</b>`, `V = ⅓ · a² · h ≈ <b>${z1(a * a * h / 3)} cm³</b>`, 'Die Grundfläche ist ein Quadrat, die vier Seitenflächen sind gleichschenklige Dreiecke, die sich in der Spitze treffen. h ist die Körperhöhe, hₛ die Höhe einer Seitenfläche.'],
      zylinder: [0, 2, 3, `O = 2 · π · r² + 2 · π · r · h ≈ <b>${z1(2 * pi * r * r + 2 * pi * r * h)} cm²</b>`, `V = π · r² · h ≈ <b>${z1(pi * r * r * h)} cm³</b>`, `Grund- und Deckfläche sind Kreise. Der Mantel ist abgewickelt ein Rechteck: so lang wie der Kreisumfang (2 · π · r ≈ ${z1(2 * pi * r)} cm) und so breit wie die Höhe.`],
      kegel: [1, 1, 2, `s = √(r² + h²) ≈ ${z1(Math.hypot(r, h))} cm · O = π · r² + π · r · s ≈ <b>${z1(pi * r * r + pi * r * Math.hypot(r, h))} cm²</b>`, `V = ⅓ · π · r² · h ≈ <b>${z1(pi * r * r * h / 3)} cm³</b>`, `Die Grundfläche ist ein Kreis. Der Mantel ist abgewickelt ein Kreisausschnitt mit dem Radius s (Mantellinie) und dem Mittelpunktswinkel 360° · r/s ≈ ${zahl(360 * r / Math.hypot(r, h), 0)}°. Die Spitze zählt als Ecke.`],
    }[st.koerper];
    const masse = K.masse.map(m => `${MASSNAME[m]} = ${st[m]} cm`).join(' · ');
    titel = `${K.name} – ${ZUSTAENDE[st.zustand]}`;
    info = [`<b>${K.name}</b> (${masse}) · ${D[0]} Ecken · ${D[1]} Kanten · ${D[2]} Flächen`, `Oberfläche: ${D[3]}`, `Volumen: ${D[4]}`,
      `<i>${D[5]} Das Netz liegt auf Karopapier: 1 Kästchen = 1 cm. Die Oberfläche ist genau die Fläche des Netzes. ${st.koerper === 'pyramide' || st.koerper === 'kegel' ? 'Das Volumen ist ein Drittel eines Prismas bzw. Zylinders mit gleicher Grundfläche und Höhe.' : ''}</i>`].join('<br>');
  }
  inhalt.add(bau.wurzel);
  const mitte = new THREE.Vector2(); bau.box.getCenter(mitte); bau.wurzel.position.x -= mitte.x; bau.wurzel.position.z -= mitte.y;
  if (st.ansicht === 'koerper' && st.koerper === 'zylinder') { const w = bau.wurzel, alt = w.position.clone(), setze0 = bau.setze; bau.setze = t => { setze0(t); w.position.add(alt); }; }
  const groesse = new THREE.Vector2(); bau.box.getSize(groesse);
  const radius = Math.max(groesse.length() / 2, hoeheK) * S + 1;
  huelle.position.y = -hoeheK * S * 0.35;
  const tVon = z => { const u = z % 12; return u < 2 ? 0 : u < 6 ? 0.5 - 0.5 * Math.cos(Math.PI * (u - 2) / 4) : u < 8.5 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * (u - 8.5) / 3.5); };
  const tStatisch = { netz: 0, halb: 0.5, koerper: 1 }[st.zustand];
  const markiere = t => { if (bau.doppelt) for (const f of bau.doppelt) { const c = t > 0.97 ? 0xef4444 : f.mesh.material.userData.farbe; f.mesh.material.color.setHex(c); f.mesh.material.emissive.setHex(c); } };
  if (bau.doppelt) for (const f of bau.doppelt) f.mesh.material.userData.farbe = f.mesh.material.color.getHex();
  let zeit = st._zeit || 0;
  const t0 = st.bewegung ? tVon(zeit) : tStatisch; bau.setze(t0); markiere(t0);
  return {
    objekt: huelle, radius, titel, info,
    update: dt => { if (!st.bewegung) return; zeit += Math.min(dt, 0.1); st._zeit = zeit; const t = tVon(zeit); bau.setze(t); markiere(t); },
  };
}
export const entsorge = entsorgeObj;
export function ausUrl(p) {
  const st = standard(); if (KOERPER[p.get('k')]) st.koerper = p.get('k'); if (ANSICHTEN[p.get('v')]) st.ansicht = p.get('v'); if (ZUSTAENDE[p.get('z')]) st.zustand = p.get('z');
  for (const m of ['a', 'b', 'c', 'h', 'r']) { const x = Number(p.get(m)); if (x >= 1 && x <= 10) st[m] = x; }
  const n = Number(p.get('n')); if (n >= 1 && n <= NETZE.length) st.netz = n;
  if (p.get('l') === '1') st.beschriftung = true; if (p.get('bw') === '1') st.bewegung = true; return st;
}
export const zuUrl = st => `&v=${st.ansicht}&k=${st.koerper}&z=${st.zustand}&a=${st.a}&b=${st.b}&c=${st.c}&h=${st.h}&r=${st.r}&n=${st.netz}`;
export function bedienung(ort, st, neu) {
  stil(); ort.innerHTML = '';
  const sel = obj => { const s = document.createElement('select'); for (const [k, v] of Object.entries(obj)) s.add(new Option(v.name || v, k)); ort.appendChild(s); return s; };
  const sA = sel(ANSICHTEN), sK = sel(KOERPER), sN = document.createElement('select'); NETZE.forEach((_, i) => sN.add(new Option(i < 11 ? `Würfelnetz ${i + 1}` : `Figur ${i + 1}: kein Netz`, i + 1))); ort.appendChild(sN);
  const sZ = sel(ZUSTAENDE);
  const knoepfe = Object.fromEntries(['a', 'b', 'c', 'h', 'r'].map(m => { const k = zahlKnopf(ort, `${m} in cm`); k.m.onclick = () => { st[m] = Math.max(1, st[m] - 1); auff(); neu(); }; k.p.onclick = () => { st[m] = Math.min(m === 'r' ? 6 : 10, st[m] + 1); auff(); neu(); }; return [m, k]; }));
  const knopf = t => { const b = document.createElement('button'); b.textContent = t; ort.appendChild(b); return b; };
  const bBew = knopf('Bewegung'), bS = knopf('Beschriftung');
  const auff = () => {
    sA.value = st.ansicht; sK.value = st.koerper; sN.value = st.netz; sZ.value = st.zustand;
    const kw = st.ansicht === 'koerper'; sK.hidden = !kw; sN.hidden = kw; bS.hidden = !kw;
    for (const [m, k] of Object.entries(knoepfe)) { k.w.hidden = !kw || !KOERPER[st.koerper].masse.includes(m); k.t.textContent = `${m} = ${st[m]} cm`; }
    bBew.classList.toggle('on', st.bewegung); bS.classList.toggle('on', st.beschriftung);
  };
  sA.onchange = () => { st.ansicht = sA.value; st._zeit = 0; auff(); neu(); };
  sK.onchange = () => { st.koerper = sK.value; st._zeit = 0; auff(); neu(); };
  sN.onchange = () => { st.netz = +sN.value; st._zeit = 0; auff(); neu(); };
  sZ.onchange = () => { st.zustand = sZ.value; st.bewegung = false; auff(); neu(); };
  bBew.onclick = () => { st.bewegung = !st.bewegung; st._zeit = 0; auff(); neu(); };
  bS.onclick = () => { st.beschriftung = !st.beschriftung; auff(); neu(); };
  auff();
}
