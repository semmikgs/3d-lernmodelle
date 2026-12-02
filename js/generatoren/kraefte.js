// Generator „Bindungskräfte“: Elektronenpaarbindung im Wassermolekül und zwischenmolekulare Kräfte
// (Van-der-Waals-Kräfte, Dipol-Dipol-Kräfte, Wasserstoffbrücken) mit Stärkevergleich.
// Elektronenpaarbindung im Kugelwolkenmodell: Sauerstoff hat 4 Kugelwolken (2 doppelt, 2 einfach besetzt), Wasserstoff 1;
// einfach besetzte Wolken überlappen zu bindenden Elektronenpaaren. O–H-Abstand 96 pm, Winkel 104,5°, Bindungsenergie 463 kJ/mol.
// Die Energiekurve ist eine Morse-Kurve mit diesen Werten. Dipol-Dipol-Kräfte werden mit dem echten Dipol-Dipol-Potenzial simuliert.
import * as THREE from 'three';
import { textSprite, entsorge as entsorgeObj, stil, zufall } from './hilfen.js';

export const ANSICHTEN = { bildung: 'Elektronenpaarbindung: Wasser entsteht', vdw: 'Van-der-Waals-Kräfte', dipol: 'Dipol-Dipol-Kräfte (HCl)', hbr: 'Wasserstoffbrücken (Wasser)', vergleich: 'Stärke der Kräfte im Vergleich' };
export const SCHRITTE = ['1 Atome getrennt', '2 Annäherung', '3 Bindung entsteht', '4 polare Bindung'];
export const standard = () => ({ ansicht: 'bildung', schritt: 4, warm: false, bewegung: false, beschriftung: false });
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const ROT = 0xdc2626, GRUEN = 0x16a34a;                 // Anziehung rot, Abstoßung grün
const glatt = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

function pfeil(farbe) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: farbe, depthTest: false, transparent: true });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), m), k = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 12), m);
  s.renderOrder = k.renderOrder = 10; g.add(s, k); g.userData = { s, k }; return g;
}
function setzePfeil(p, von, richtung, laenge) {
  if (laenge < 0.05) { p.visible = false; return; } p.visible = true;
  const d = richtung.clone().normalize(); p.position.copy(von); p.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  p.userData.s.scale.y = laenge; p.userData.s.position.y = laenge / 2; p.userData.k.position.y = laenge + 0.2;
}
const wolkeMat = (farbe, op = 0.35) => new THREE.MeshStandardMaterial({ color: farbe, transparent: true, opacity: op, depthWrite: false, roughness: 0.3 });
const punkt = () => new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
const rumpf = (txt, r, farbe) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.4 }))); const t = textSprite(txt, '#fff', r * 0.9, 'rgba(0,0,0,0)'); t.renderOrder = 11; t.material.depthTest = false; g.add(t); return g; };

// ===================== 1) Wassermolekül entsteht =====================
function bildung(wurzel, st, etik, schild) {
  const E = 50;                                          // 1 Einheit = 50 pm
  const RE = 96 / E, W = THREE.MathUtils.degToRad(104.5 / 2);
  const dir = [V(-Math.sin(W), -Math.cos(W)), V(Math.sin(W), -Math.cos(W))];
  const lpDir = [V(0, 0.58, 0.82).normalize(), V(0, 0.58, -0.82).normalize()];
  const O = rumpf('O', 0.55, 0xdc2626); wurzel.add(O);
  // freie Elektronenpaare (doppelt besetzte Kugelwolken)
  for (const d of lpDir) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), wolkeMat(0x7c3aed, 0.3)); w.position.copy(d).multiplyScalar(1.05); wurzel.add(w); for (const s of [-1, 1]) { const p = punkt(); p.position.copy(w.position).add(V(s * 0.25, 0, 0)); wurzel.add(p); } }
  // je Bindungsseite: einfach besetzte O-Wolke, H-Atom mit Wolke, Bindungswolke
  const seiten = dir.map((d, i) => {
    const oW = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), wolkeMat(0x60a5fa, 0.3)); wurzel.add(oW);
    const oE = punkt(); wurzel.add(oE);
    const H = rumpf('H', 0.32, 0x64748b); wurzel.add(H);
    const hW = new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 20), wolkeMat(0x93c5fd, 0.3)); wurzel.add(hW);
    const hE = punkt(); wurzel.add(hE);
    const bW = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), wolkeMat(0x2563eb, 0.32)); wurzel.add(bW);
    const anz = pfeil(ROT), abs = pfeil(GRUEN); wurzel.add(anz, abs);
    const dm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1e293b })); wurzel.add(dm);
    return { d, oW, oE, H, hW, hE, bW, anz, abs, dm, i };
  });
  // Teilladungen, Winkelbogen, Dipolpfeil
  const dMinus = textSprite('δ−', '#1d4ed8', 0.7, 'rgba(0,0,0,0)'); dMinus.position.set(0, 1.9, 0); wurzel.add(dMinus);
  const dPlus = dir.map(d => { const t = textSprite('δ+', '#b91c1c', 0.6, 'rgba(0,0,0,0)'); t.position.copy(d).multiplyScalar(RE + 0.75).add(V(0, -0.35, 0.3)); wurzel.add(t); return t; });
  const bogen = (() => { const pts = []; for (let i = 0; i <= 30; i++) { const w = -Math.PI / 2 - W + 2 * W * i / 30; pts.push(V(Math.cos(w) * 0.9, Math.sin(w) * 0.9, 0.05)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x111827 })); wurzel.add(l); return l; })();
  const winkel = textSprite('104,5°', '#111827', 0.45, 'rgba(255,255,255,0.8)'); winkel.position.set(0, -1.45, 0.1); wurzel.add(winkel);
  // Energiediagramm (Morse-Kurve) rechts
  const DE = 463, A = 2.2 / 100 * E;                     // Steilheit pro Einheit
  const energie = r => DE * ((1 - Math.exp(-A * (r - RE))) ** 2 - 1);
  const dia = new THREE.Group(); dia.position.set(5.4, -0.6, 0); wurzel.add(dia);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(0, 0, 512, 400); g.strokeStyle = '#111827'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(60, 20); g.lineTo(60, 380); g.lineTo(500, 380); g.stroke();
    const X = r => 60 + (r - 1) / 6.5 * 430, Y = e => 120 - e / DE * 230;
    g.strokeStyle = '#94a3b8'; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(60, Y(0)); g.lineTo(500, Y(0)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#2563eb'; g.lineWidth = 4; g.beginPath(); for (let r = 1.2; r <= 7.5; r += 0.02) { const y = Math.max(15, Y(energie(r))); r === 1.2 ? g.moveTo(X(r), y) : g.lineTo(X(r), y); } g.stroke();
    g.fillStyle = '#111827'; g.font = 'bold 22px system-ui'; g.fillText('Energie', 70, 40); g.fillText('Abstand O–H', 330, 370);
    g.font = '20px system-ui'; g.fillStyle = '#b91c1c'; g.fillText('−463 kJ/mol', X(RE) + 14, Y(-DE) + 6); g.fillStyle = '#334155'; g.fillText('96 pm', X(RE) - 26, 398 - 22);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.12, 4), new THREE.MeshBasicMaterial({ map: t, transparent: true })); dia.add(m);
    dia.userData.X = r => -2.56 + X(r) / 512 * 5.12; dia.userData.Y = e => 2 - Math.max(15, Y(e)) / 400 * 4; }
  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdc2626 })); dia.add(marker);
  // Phasenanzeige
  const phase = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true })); phase.renderOrder = 12; phase.position.set(0.8, -4.3, 0); wurzel.add(phase);
  const TEXTE = ['Sauerstoff hat 6 Außenelektronen in 4 Kugelwolken: 2 doppelt besetzt, 2 einfach besetzt.\nJedes Wasserstoffatom hat 1 Elektron in einer einfach besetzten Kugelwolke.',
    'Die Atome ziehen sich an: Jeder Atomkern zieht die Elektronen des anderen an (rot).\nKommen sich die Kerne zu nahe, stoßen sie sich ab (grün).',
    'Die einfach besetzten Kugelwolken überlappen: Es entstehen zwei bindende Elektronenpaare.\nAnziehung und Abstoßung sind im Gleichgewicht (96 pm) – dabei wird Energie frei.',
    'Sauerstoff zieht die bindenden Elektronen stärker an (Elektronegativität 3,4 statt 2,2):\npolare Bindungen. Das gewinkelte Molekül ist ein Dipol: δ− am Sauerstoff, δ+ an den Wasserstoffatomen.'];
  let letzte = -1;
  const zeige = tt => {
    const r = tt < 2 ? 4.6 : tt < 6 ? 4.6 - (4.6 - 2.5) * glatt((tt - 2) / 4) : tt < 8 ? 2.5 - (2.5 - RE) * glatt((tt - 6) / 2) : RE;
    const m = glatt((tt - 6) / 1.6), p = glatt((tt - 8) / 2.5), stufe = tt < 2 ? 0 : tt < 6 ? 1 : tt < 8 ? 2 : 3;
    for (const s of seiten) {
      const hPos = s.d.clone().multiplyScalar(r), oPos = s.d.clone().multiplyScalar(1.05);
      s.H.position.copy(hPos); s.hW.position.copy(hPos);
      s.oW.position.copy(oPos);
      s.oW.visible = s.hW.visible = s.oE.visible = s.hE.visible = m < 0.98;
      s.oW.material.opacity = s.hW.material.opacity = 0.3 * (1 - m);
      s.oE.position.copy(oPos).lerp(hPos, 0.5 * m); s.hE.position.copy(hPos).lerp(oPos, 0.5 * m);
      // Bindungswolke: zwischen O und H, mit Polarität zum O verschoben
      const f = 0.5 - 0.14 * p, mitte = s.d.clone().multiplyScalar(RE * f + 0.2 * (1 - f));
      s.bW.visible = m > 0.02; s.bW.position.copy(mitte); s.bW.quaternion.setFromUnitVectors(V(0, 1, 0), s.d); s.bW.scale.set(0.9 + 0.1 * p, 1.35, 0.9 + 0.1 * p); s.bW.material.opacity = 0.34 * m;
      s.dm.visible = m > 0.98; s.dm.position.copy(mitte).add(V(0, 0, 0.25));
      if (m > 0.98) { s.oE.visible = true; s.oE.position.copy(mitte).add(V(0, 0, -0.25)); }
      // Kräfte während der Annäherung: Anziehung ~ (RE/r)², Abstoßung ~ (RE/r)⁸ → Gleichgewicht bei RE
      const fa = Math.min(2.2, 1.3 * (RE / r) ** 2), fb = Math.min(2.2, 1.3 * (RE / r) ** 8);
      const sicht = st.beschriftung !== null && stufe >= 1 && stufe <= 2;
      setzePfeil(s.anz, hPos.clone().add(V(0, 0, 0.6)), s.d.clone().negate(), sicht ? fa : 0);
      setzePfeil(s.abs, hPos.clone().add(V(0, 0, -0.6)), s.d.clone(), sicht ? fb : 0);
    }
    dMinus.visible = p > 0.3; for (const t of dPlus) t.visible = p > 0.3;
    bogen.visible = winkel.visible = p > 0.5 || tt >= 7.9;
    
    marker.position.set(dia.userData.X(Math.min(7.4, r)), dia.userData.Y(energie(r)), 0.02);
    if (stufe !== letzte && st.beschriftung) { letzte = stufe; const s = textSprite(TEXTE[stufe], '#111827', 0.36); if (phase.material.map) phase.material.map.dispose(); phase.material.map = s.material.map; phase.scale.copy(s.scale); phase.material.needsUpdate = true; }
    phase.visible = st.beschriftung;
  };
  schild('Atomrumpf Sauerstoff', V(0.4, 0.3, 0), V(-4.6, 3.2, 0));
  schild('freies Elektronenpaar', V(0, 0.6, 1.2), V(-4.6, 1.8, 0));
  schild('bindendes Elektronenpaar', V(-0.9, -0.8, 0.5), V(-4.6, -0.6, 0));
  schild('Atomrumpf Wasserstoff', V(-1.5, -1.2, 0), V(-4.6, -2.2, 0));
  schild('Rot: Anziehung · Grün: Abstoßung', V(-1.5, -1.2, 0.6), V(-4.6, -3.4, 0));
  schild('Energie bei der Bindung', V(5.4, 1.4, 0), V(5.4, 2.6, 0));
  return { zeige, dauer: 12, start: [1, 4.5, 7.9, 11.9][st.schritt - 1], radius: 6 };
}

// ===================== 2) Van-der-Waals-Kräfte =====================
function vdw(wurzel, st, etik, schild) {
  const atome = [-2.6, 2.6].map(x => {
    const g = new THREE.Group(); g.position.set(x, 3.2, 0); wurzel.add(g);
    g.add(rumpf('Ar', 0.5, 0x475569));
    const w = new THREE.Mesh(new THREE.SphereGeometry(1.9, 36, 24), wolkeMat(0x60a5fa, 0.32)); g.add(w);
    const minus = textSprite('δ−', '#1d4ed8', 0.6, 'rgba(0,0,0,0)'), plus = textSprite('δ+', '#b91c1c', 0.6, 'rgba(0,0,0,0)'); g.add(minus, plus);
    return { g, w, minus, plus };
  });
  const anz = [pfeil(ROT), pfeil(ROT)]; for (const p of anz) wurzel.add(p);
  // Kettenlänge: zwei Pentan-Moleküle (gestreckt, große Berührungsfläche) vs. zwei 2,2-Dimethylpropan-Moleküle (kugelig)
  const gruppeM = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.4 });
  const kette = (x0, y0, z0) => { const pts = []; for (let i = 0; i < 5; i++) { const p = V(x0 + i * 1.1, y0 + (i % 2) * 0.55, z0); pts.push(p); const k = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), gruppeM); k.position.copy(p); wurzel.add(k); } return pts; };
  const kugel = (x0, y0, z0) => { const c = V(x0, y0, z0), pts = [c]; const k = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), gruppeM); k.position.copy(c); wurzel.add(k); for (const d of [V(1, 1, 1), V(-1, -1, 1), V(-1, 1, -1), V(1, -1, -1)]) { const p = c.clone().addScaledVector(d.normalize(), 1.05); pts.push(p); const s = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), gruppeM); s.position.copy(p); wurzel.add(s); } return pts; };
  const kontakte = (a, b, max) => { const l = []; for (const p of a) for (const q of b) if (p.distanceTo(q) < max) l.push(p, q); const g = new THREE.BufferGeometry().setFromPoints(l); const m = new THREE.LineSegments(g, new THREE.LineDashedMaterial({ color: ROT, dashSize: 0.15, gapSize: 0.1 })); m.computeLineDistances(); wurzel.add(m); return l.length / 2; };
  const k1 = kette(-7.6, -2.6, 0), k2 = kette(-7.6, -4.2, 0); const n1 = kontakte(k1, k2, 1.9);
  const p1 = kugel(4.2, -2.5, 0), p2 = kugel(4.2, -4.85, 0); const n2 = kontakte(p1, p2, 1.9);
  const t1 = textSprite(`Pentan C₅H₁₂: gestreckt, große Berührungsfläche\n${n1} Kontaktstellen · Siedetemperatur 36 °C`, '#111827', 0.38); t1.position.set(-5.4, -6.4, 0); wurzel.add(t1);
  const t2 = textSprite(`2,2-Dimethylpropan C₅H₁₂: kugelig, kleine Berührungsfläche\n${n2} Kontaktstellen · Siedetemperatur 10 °C`, '#111827', 0.38); t2.position.set(4.2, -7.2, 0); wurzel.add(t2);
  const zeige = t => {
    // zufällige Schwankung der Elektronenwolke von Atom A; Atom B wird influenziert (gleiche Richtung, etwas verzögert)
    const roh = u => 0.75 * Math.sin(u * 1.7) * Math.sin(u * 0.63 + 1) + 0.12 * Math.sin(u * 4.1), oA = roh(t), oB = 0.85 * roh(t - 0.35);
    [oA, oB].forEach((o, i) => {
      const a = atome[i]; a.w.position.x = o; a.w.scale.set(1 + Math.abs(o) * 0.15, 1 - Math.abs(o) * 0.08, 1); const stark = Math.abs(o) > 0.12;
      a.minus.visible = a.plus.visible = stark && st.beschriftung !== null;
      a.minus.position.set(Math.sign(o) * 2.3, 0.9, 0.5); a.plus.position.set(-Math.sign(o) * 2.3, 0.9, 0.5);
    });
    const kraft = Math.min(1.6, Math.min(Math.abs(oA), Math.abs(oB)) * 4) * (Math.sign(oA) === Math.sign(oB) ? 1 : 0);
    setzePfeil(anz[0], V(-0.7, 3.2, 1), V(-1, 0, 0), kraft); setzePfeil(anz[1], V(0.7, 3.2, 1), V(1, 0, 0), kraft);
    anz[0].quaternion.setFromUnitVectors(V(0, 1, 0), V(1, 0, 0)); anz[1].quaternion.setFromUnitVectors(V(0, 1, 0), V(-1, 0, 0));
    anz[0].position.set(-2.0 - kraft, 3.2, 2.0); anz[1].position.set(2.0 + kraft, 3.2, 2.0);
  };
  schild('Elektronenwolke verschiebt sich zufällig:\nkurzzeitiger Dipol', V(-2.6, 5.1, 0), V(-6.5, 7.2, 0));
  schild('Nachbaratom wird beeinflusst:\ninduzierter Dipol', V(2.6, 5.1, 0), V(6.5, 7.2, 0));
  schild('Anziehung', V(0, 3.2, 2), V(0, 6.6, 0));
  return { zeige, dauer: 1e9, start: 2.2, radius: 10.5 };
}

// ===================== 3) Dipol-Dipol-Kräfte (simuliert) =====================
function dipol(wurzel, st, etik, schild) {
  const zf = zufall(5), N = [4, 3], A = 3.1, mol = [];
  for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) {
    const g = new THREE.Group(); g.position.set((i - (N[0] - 1) / 2) * A, (j - (N[1] - 1) / 2) * A, 0); wurzel.add(g);
    const cl = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 16), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 })); cl.position.x = -0.45; g.add(cl);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })); h.position.x = 0.95; g.add(h);
    const tm = textSprite('δ−', '#ffffff', 0.5, 'rgba(0,0,0,0)'); tm.position.set(-0.45, 0, 1.0); tm.material.depthTest = false; g.add(tm);
    const tp = textSprite('δ+', '#b91c1c', 0.4, 'rgba(0,0,0,0)'); tp.position.set(1.0, 0.1, 0.7); tp.material.depthTest = false; g.add(tp);
    mol.push({ g, w: zf() * Math.PI * 2, tm, tp });
  }
  const linien = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: ROT, dashSize: 0.18, gapSize: 0.12 })); wurzel.add(linien);
  // Dipol-Dipol-Energie in der Ebene; Dipol zeigt von Cl (δ−) nach H (δ+)
  const energie = (k, w) => { let U = 0; const p = V(Math.cos(w), Math.sin(w)); for (const [j, n] of mol.entries()) { if (j === k) continue; const r = n.g.position.clone().sub(mol[k].g.position), d = r.length(), e = r.normalize(), q = V(Math.cos(n.w), Math.sin(n.w)); U += (p.dot(q) - 3 * p.dot(e) * q.dot(e)) / d ** 3; } return U; };
  const schritt = (dt, T) => { for (let k = 0; k < mol.length; k++) { const m = mol[k], g = (energie(k, m.w + 1e-3) - energie(k, m.w - 1e-3)) / 2e-3; m.w += -60 * g * dt + (zf() - 0.5) * T * Math.sqrt(dt) * 6; } };
  for (let i = 0; i < (st.bewegung ? 0 : 400); i++) schritt(0.01, 0.15);
  const zeige = (t, dt = 0) => {
    if (dt) schritt(Math.min(dt, 0.05), st.warm ? 1.6 : 0.25);
    const l = [];
    for (const m of mol) m.g.rotation.z = m.w;
    for (const a of mol) for (const b of mol) { if (a === b) continue; const h = V(0.95, 0).applyAxisAngle(V(0, 0, 1), a.w).add(a.g.position), c = V(-0.45, 0).applyAxisAngle(V(0, 0, 1), b.w).add(b.g.position); if (h.distanceTo(c) < 2.2) l.push(h.setZ(0.6), c.setZ(0.6)); }
    linien.geometry.dispose(); linien.geometry = new THREE.BufferGeometry().setFromPoints(l); linien.computeLineDistances();
  };
  schild('δ+ (H) zieht δ− (Cl)\ndes Nachbarn an', V(0, 0, 1), V(0, 7.2, 0));
  return { zeige, dauer: 1e9, start: 0, radius: 9 };
}

// ===================== 4) Wasserstoffbrücken =====================
function hbr(wurzel, st, etik, schild) {
  const S = 1.25, OO = 2.76 * S, OH = 0.96 * S, zf = zufall(9);
  const t4 = [V(1, 1, 1), V(-1, -1, 1), V(-1, 1, -1), V(1, -1, -1)].map(v => v.normalize());
  const molekuele = [];
  const wasser = (pos, hRicht) => {
    const g = new THREE.Group(); g.position.copy(pos); wurzel.add(g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.62 * S, 24, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })));
    const hs = hRicht.map(d => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.34 * S, 18, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })); h.position.copy(d).multiplyScalar(OH); g.add(h);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, OH, 8), new THREE.MeshStandardMaterial({ color: 0x9ca3af })); b.position.copy(d).multiplyScalar(OH / 2); b.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(b); return h; });
    const m = { g, hs, basis: pos.clone(), phase: zf() * 10 }; molekuele.push(m); return m;
  };
  // Mitte: gibt zwei H ab (t4[0], t4[1]) und nimmt zwei auf (t4[2], t4[3]); Nachbarn tetraedrisch – wie im Eis
  const mitte = wasser(V(0, 0, 0), [t4[0], t4[1]]);
  const aussen = (d, v) => { const q = V(0, 1, 0).cross(d).lengthSq() > 0.1 ? V(0, 1, 0).cross(d).normalize() : V(1, 0, 0); return d.clone().multiplyScalar(0.33).addScaledVector(q, v).normalize(); };
  const nachbarn = t4.map((d, k) => { const pos = d.clone().multiplyScalar(OO);
    const richt = k < 2 ? [aussen(d, 0.95), aussen(d, -0.95)] : [d.clone().negate(), aussen(d, 0.95)];
    return wasser(pos, richt); });
  // freie Elektronenpaare der Mitte zu den Spendern hin
  for (const d of [t4[2], t4[3]]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.42 * S, 18, 12), wolkeMat(0x7c3aed, 0.32)); w.position.copy(d).multiplyScalar(0.75 * S); mitte.g.add(w); }
  // Wasserstoffbrücken als gestrichelte Linien (H···O), brechen bei zu großem Abstand
  const paare = [[mitte, 0, nachbarn[0]], [mitte, 1, nachbarn[1]], [nachbarn[2], 0, mitte], [nachbarn[3], 0, mitte]];
  const PKT = 7, punkte = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2563eb }), paare.length * PKT); wurzel.add(punkte); const hilf = new THREE.Object3D();
  const ladung = [];
  if (st.beschriftung) for (const m of [mitte, nachbarn[2]]) { const o = textSprite('δ−', '#1d4ed8', 0.5, 'rgba(0,0,0,0)'); o.position.set(0.5, 0.7, 0.4); m.g.add(o); for (const h of m.hs) { const p = textSprite('δ+', '#b91c1c', 0.42, 'rgba(0,0,0,0)'); p.position.copy(h.position).multiplyScalar(1.45); m.g.add(p); } ladung.push(o); }
  const zeige = (t, dt = 0) => {
    const amp = st.warm ? 0.6 : 0.12, l = [];
    for (const m of molekuele) { const s = m.phase; m.g.position.copy(m.basis).add(V(Math.sin(t * 1.9 + s), Math.sin(t * 2.3 + 2 * s), Math.sin(t * 1.6 + 3 * s)).multiplyScalar(amp)); m.g.rotation.set(Math.sin(t * 1.3 + s) * amp * 0.4, Math.sin(t * 1.7 + s) * amp * 0.4, 0); m.g.updateMatrixWorld(); }
    wurzel.updateMatrixWorld();
    let n = 0;
    for (const [sp, k, ak] of paare) { const h = sp.hs[k].getWorldPosition(V(0, 0, 0)), o = ak.g.getWorldPosition(V(0, 0, 0)); wurzel.worldToLocal(h); wurzel.worldToLocal(o);
      if (h.distanceTo(o) < 2.25 * S) { const e = o.clone().lerp(h, 0.22), a0 = h.clone().lerp(e, 0.2); for (let i = 0; i < PKT; i++) { hilf.position.copy(a0).lerp(e, i / (PKT - 1)); hilf.updateMatrix(); punkte.setMatrixAt(n++, hilf.matrix); } } }
    punkte.count = n; punkte.instanceMatrix.needsUpdate = true;
  };
  schild('Wasserstoffbrücke (Punkte)\nca. 180 pm lang', t4[0].clone().multiplyScalar(OO * 0.6), V(5.5, 5.5, 0));
  schild('Elektronenpaarbindung O–H\n96 pm', t4[1].clone().multiplyScalar(OH * 0.5), V(-6, -5, 0));
  schild('freies Elektronenpaar nimmt\nein δ+-H des Nachbarn auf', t4[2].clone().multiplyScalar(0.8 * S), V(-6, 5, 0));
  return { zeige, dauer: 1e9, start: 0, radius: 8.5 };
}

// ===================== 5) Vergleich der Stärke =====================
function vergleich(wurzel, st, etik, schild) {
  const Y = e => Math.log10(e) * 2.4 + 2.4;               // logarithmische Skala: 0,1 → 0, 1000 → 9,6
  const ax = new THREE.Mesh(new THREE.BoxGeometry(0.1, Y(2000) - Y(0.1), 0.1), new THREE.MeshBasicMaterial({ color: 0x334155 })); ax.position.set(-6.5, (Y(2000) + Y(0.1)) / 2, 0); wurzel.add(ax);
  for (const e of [0.1, 1, 10, 100, 1000]) { const t = textSprite(`${e.toLocaleString('de-DE')} kJ/mol`, '#334155', 0.4); t.position.set(-7.4 - t.scale.x / 2 + 0.6, Y(e), 0); wurzel.add(t); const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x334155 })); s.position.set(-6.5, Y(e), 0); wurzel.add(s); }
  const balken = [            // Name, typischer Wert, Bereich von–bis, Farbe, Beispiel, Siedetemperatur
    ['Van-der-Waals-\nKräfte', 2, 0.1, 10, 0x60a5fa, 'z. B. zwischen\nMethan-Molekülen', -162],
    ['Dipol-Dipol-\nKräfte', 15, 5, 25, 0x22c55e, 'z. B. zwischen\nHCl-Molekülen', -85],
    ['Wasserstoff-\nbrücken', 21, 10, 50, 0x7c3aed, 'z. B. zwischen\nWassermolekülen: 21', 100],
    ['Elektronenpaar-\nbindung', 463, 150, 1000, 0xdc2626, 'z. B. O–H im\nWassermolekül: 463', null],
  ];
  const strich = new THREE.MeshBasicMaterial({ color: 0x111827 });
  balken.forEach(([n, w, a, b, f, bsp, sdp], i) => {
    const x = -4.5 + i * 3.2, h = Y(w) - Y(0.1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, 1.2), new THREE.MeshStandardMaterial({ color: f, roughness: 0.4 })); m.position.set(x, Y(0.1) + h / 2, 0); wurzel.add(m);
    // Bereich als Fehlerbalken
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.08, Y(b) - Y(a), 0.08), strich); sb.position.set(x, (Y(a) + Y(b)) / 2, 0.7); wurzel.add(sb);
    for (const e of [a, b]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), strich); q.position.set(x, Y(e), 0.7); wurzel.add(q); }
    const t = textSprite(n, '#111827', 0.42); t.position.set(x, -0.9, 0); wurzel.add(t);
    const s = textSprite(`${a.toLocaleString('de-DE')}–${b.toLocaleString('de-DE')} kJ/mol\n${bsp}${sdp !== null ? `\nSiedetemp. ${sdp} °C` : ''}`, '#334155', 0.32); s.position.set(x, Y(b) + 1.0, 0); wurzel.add(s);
  });
  const t = textSprite('Balken: typischer Wert · Strich: Bereich · logarithmische Skala (jede Stufe 10-mal so stark)', '#475569', 0.38); t.position.set(1.2, -2.2, 0); wurzel.add(t);
  wurzel.position.y = -3.5;
  return { zeige: () => {}, dauer: 1e9, start: 0, radius: 9.5 };
}

export function erzeuge(st) {
  const wurzel = new THREE.Group(), etik = new THREE.Group(); wurzel.add(etik);
  const schild = (txt, a, z) => { const s = textSprite(txt, '#1f2937', 0.45); s.position.copy(z); etik.add(s); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, z]), new THREE.LineBasicMaterial({ color: 0x334155, depthTest: false })); l.renderOrder = 9; etik.add(l); };
  const bau = { bildung, vdw, dipol, hbr, vergleich }[st.ansicht](wurzel, st, etik, schild);
  etik.visible = st.beschriftung;
  let t = st.bewegung ? (st._zeit ?? bau.start) : bau.start;
  bau.zeige(t % bau.dauer, 0);
  const info = {
    bildung: '<b>Elektronenpaarbindung (Atombindung) im Wassermolekül</b><br><i>Sauerstoff hat sechs Außenelektronen, Wasserstoff eines. Im Kugelwolkenmodell überlappen die einfach besetzten Kugelwolken: Je ein Elektron vom Sauerstoff und eines vom Wasserstoff bilden ein gemeinsames, bindendes Elektronenpaar. So hat Sauerstoff acht Außenelektronen (Edelgaskonfiguration), jedes Wasserstoffatom zwei. Die Kerne werden vom gemeinsamen Elektronenpaar zusammengehalten; zu nah dürfen sie sich nicht kommen, sonst stoßen sie sich ab. Beim richtigen Abstand (96 pm) ist die Energie am niedrigsten – pro O–H-Bindung werden 463 kJ/mol frei. Die beiden freien Elektronenpaare drücken die Bindungen zusammen: Das Molekül ist gewinkelt (104,5°). Weil Sauerstoff die Elektronen stärker anzieht, ist das Molekül ein Dipol.</i>',
    vdw: '<b>Van-der-Waals-Kräfte</b><br><i>Die Elektronen in der Hülle bewegen sich ständig. Für einen kurzen Moment sind sie ungleich verteilt: Eine Seite ist leicht negativ (δ−), die andere leicht positiv (δ+) – ein kurzzeitiger Dipol. Er verschiebt die Elektronen im Nachbarteilchen (induzierter Dipol), und die beiden ziehen sich an. Diese Kräfte wirken zwischen allen Teilchen, sind aber schwach. Sie werden stärker, je größer die Teilchen sind (mehr Elektronen) und je größer die Berührungsfläche ist: Das gestreckte Pentan siedet bei 36 °C, das kugelige 2,2-Dimethylpropan mit gleicher Summenformel schon bei 10 °C.</i>',
    dipol: '<b>Dipol-Dipol-Kräfte</b><br><i>Chlor zieht die Elektronen der H–Cl-Bindung stärker an als Wasserstoff: Das Molekül hat dauerhaft eine negative (δ−) und eine positive Seite (δ+) – es ist ein permanenter Dipol. Benachbarte Dipole drehen sich so, dass sich ungleiche Teilladungen gegenüberstehen, und ziehen sich an. Diese Kräfte sind stärker als Van-der-Waals-Kräfte. Die Simulation berechnet die Kräfte zwischen den Dipolen; mit „Wärme“ stört die Teilchenbewegung die Ordnung.</i>',
    hbr: '<b>Wasserstoffbrücken</b><br><i>Im Wassermolekül trägt das H-Atom eine stark positive Teilladung (δ+), weil Sauerstoff die Bindungselektronen fast ganz zu sich zieht. Dieses H-Atom wird vom freien Elektronenpaar eines Sauerstoffatoms im Nachbarmolekül angezogen: eine Wasserstoffbrücke. Jedes Wassermolekül kann bis zu vier Brücken bilden – zwei über seine H-Atome, zwei über seine freien Elektronenpaare. Deshalb siedet Wasser erst bei 100 °C, obwohl die Moleküle so klein sind (Schwefelwasserstoff H₂S siedet schon bei −60 °C). Im Eis sind alle Moleküle so in einem weiten Gitter verbunden – Eis ist deshalb leichter als Wasser. Mit „Wärme“ bewegen sich die Moleküle stärker, Brücken brechen und bilden sich neu.</i>',
    vergleich: '<b>Wie stark sind die Kräfte?</b><br><i>Elektronenpaarbindungen halten die Atome innerhalb eines Moleküls zusammen und sind sehr stark. Die zwischenmolekularen Kräfte – Van-der-Waals-Kräfte, Dipol-Dipol-Kräfte und Wasserstoffbrücken – wirken zwischen den Molekülen und sind viel schwächer. Sie entscheiden darüber, bei welcher Temperatur ein Stoff schmilzt oder siedet: Methan (nur Van-der-Waals) siedet bei −162 °C, Chlorwasserstoff (Dipol) bei −85 °C, Wasser (Wasserstoffbrücken) bei 100 °C. Beim Sieden werden nur die Kräfte zwischen den Molekülen überwunden, die Moleküle selbst bleiben ganz.</i>',
  }[st.ansicht];
  return {
    objekt: wurzel, radius: bau.radius, titel: `Bindungskräfte – ${ANSICHTEN[st.ansicht]}`, info,
    update: dt => { if (!st.bewegung) return; dt = Math.min(dt, 0.1); t += dt * (st.ansicht === 'bildung' ? 1 : 1); st._zeit = t; bau.zeige(t % bau.dauer, dt); },
  };
}
export const entsorge = entsorgeObj;
export function ausUrl(p) { const st = standard(); if (ANSICHTEN[p.get('v')]) st.ansicht = p.get('v'); const s = +p.get('s'); if (s >= 1 && s <= 4) st.schritt = s; if (p.get('b') === '1') st.beschriftung = true; if (p.get('a') === '1') st.bewegung = true; if (p.get('w') === '1') st.warm = true; return st; }
export const zuUrl = st => `&v=${st.ansicht}&s=${st.schritt}`;
export function bedienung(ort, st, neu) {
  stil(); ort.innerHTML = '';
  const s = document.createElement('select'); for (const [k, v] of Object.entries(ANSICHTEN)) s.add(new Option(v, k)); ort.appendChild(s);
  const sS = document.createElement('select'); SCHRITTE.forEach((n, i) => sS.add(new Option(n, i + 1))); ort.appendChild(sS);
  const knopf = t => { const b = document.createElement('button'); b.textContent = t; ort.appendChild(b); return b; };
  const bB = knopf('Bewegung'), bW = knopf('Wärme'), bS = knopf('Beschriftung');
  const auff = () => { s.value = st.ansicht; sS.value = st.schritt; sS.hidden = st.ansicht !== 'bildung'; bW.hidden = !['dipol', 'hbr'].includes(st.ansicht); bB.hidden = st.ansicht === 'vergleich';
    bB.classList.toggle('on', st.bewegung); bW.classList.toggle('on', st.warm); bS.classList.toggle('on', st.beschriftung); };
  s.onchange = () => { st.ansicht = s.value; st._zeit = undefined; auff(); neu(); };
  sS.onchange = () => { st.schritt = +sS.value; st.bewegung = false; st._zeit = undefined; auff(); neu(); };
  bB.onclick = () => { st.bewegung = !st.bewegung; st._zeit = undefined; auff(); neu(); };
  bW.onclick = () => { st.warm = !st.warm; auff(); };
  bS.onclick = () => { st.beschriftung = !st.beschriftung; auff(); neu(); };
  auff();
}
