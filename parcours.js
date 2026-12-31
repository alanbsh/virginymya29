// Le guidage de la visite 3D (le même fichier sert aux deux sites).
// La visite est une suite d'arrêts. Chaque arrêt est un cadrage : où l'on se tient, vers où l'on regarde.
// D'un arrêt au suivant, position et regard glissent ensemble, sans à-coup et sans jamais dépasser (donc sans traverser un mur).

// Se placer bien en face d'un objet accroché, à la bonne distance pour qu'il tienne dans la partie libre de l'écran.
// o : x, y, z du centre, l et h, nx et nz (vers où il est tourné) ; v : largeur et hauteur d'écran, fov, bandeaux du haut et du bas, hauteur des yeux
function cadrer(o, v, {marge = 1.2, plus = 0, dMin = 1.5, dMax = 8, biais = 0, sol = 0} = {}) {
  const portrait = v.w < v.h, ex = portrait ? 0 : plus, tv = 2 * Math.tan(v.fov * Math.PI / 360), libre = Math.max(120, v.h - v.haut - v.bas);
  const d = Math.min(dMax, Math.max(dMin, o.h * marge / tv * v.h / libre, (o.l + ex) * (portrait ? 1.15 : marge) / (tv * v.w / v.h))), cx = o.x + o.nz * ex / 2, cz = o.z - o.nx * ex / 2;
  // un léger recul de biais : on voit la photo de face, et un peu de la salle derrière elle
  const x = cx + o.nx * d * Math.cos(biais), z = cz + o.nz * d * Math.cos(biais) + Math.abs(o.nx) * d * Math.sin(biais), dy = (v.haut - v.bas) / 2 * tv * d / v.h, y = Math.min(v.oeil + sol + .32, Math.max(v.oeil + sol - .1, o.y + dy)); // on se hausse un peu devant ce qui est haut
  return {x, y, z, cap: Math.atan2(x - cx, z - cz), pente: Math.atan2(o.y + dy - y, d), arret: true, o};
}

function tracerParcours(cles) {
  const C = ["x", "y", "z", "cap", "pente"], n = cles.length; let L = 0;
  cles.forEach((c, i) => { if (i) { const a = cles[i - 1]; L += Math.max(.6, Math.hypot(c.x - a.x, c.z - a.z) + 3.2 * Math.abs(c.cap - a.cap)); } c.s = L; });
  const m = {}; for (const k of C) { // pentes d'une courbe monotone par morceaux (Fritsch-Carlson)
    const h = [], d = []; for (let i = 0; i < n - 1; i++) { h.push(cles[i + 1].s - cles[i].s); d.push((cles[i + 1][k] - cles[i][k]) / h[i]); }
    m[k] = cles.map((_, i) => { if (!i || i === n - 1 || d[i - 1] * d[i] <= 0) return 0; const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; return (a + b) / (a / d[i - 1] + b / d[i]); });
  }
  const arrets = cles.filter(c => c.arret), der = arrets.length - 1, borne = (x, a, b) => Math.min(b, Math.max(a, x));
  const rang = s => { let i = 0; while (i < der - 1 && s >= arrets[i + 1].s) i++; return i; };
  const uDe = s => { const i = rang(s), a = arrets[i], b = arrets[Math.min(der, i + 1)]; return b === a ? i : borne(i + (s - a.s) / (b.s - a.s), 0, der); };
  const sDe = u => { u = borne(u, 0, der); const i = Math.min(der, Math.floor(u)), a = arrets[i], b = arrets[Math.min(der, i + 1)]; return a.s + (b.s - a.s) * (u - i); };
  function pose(s, out) {
    // on ralentit un peu à l'approche de chaque arrêt
    const i = rang(s), a = arrets[i], b = arrets[Math.min(der, i + 1)]; if (b !== a) { const t = borne((s - a.s) / (b.s - a.s), 0, 1); s = a.s + (b.s - a.s) * (t + .35 * (t * t * (3 - 2 * t) - t)); }
    let j = 0; while (j < n - 2 && s > cles[j + 1].s) j++; const p = cles[j], q = cles[j + 1], h = q.s - p.s, t = borne((s - p.s) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    for (const k of C) out[k] = (2 * t3 - 3 * t2 + 1) * p[k] + (t3 - 2 * t2 + t) * h * m[k][j] + (3 * t2 - 2 * t3) * q[k] + (t3 - t2) * h * m[k][j + 1]; return out;
  }
  return {cles, arrets, LONG: arrets[der].s, uDe, sDe, pose};
}

// Rejoindre une valeur en douceur : départ progressif, arrivée progressive, vitesse limitée
function rejoindre(e, but, dt, duree, vMax) {
  const w = 2 / duree, x = w * dt, f = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = Math.min(vMax * duree, Math.max(-vMax * duree, e.s - but)), t = (e.v + w * d) * dt; let r = e.s - d + (d + t) * f; e.v = (e.v - w * t) * f;
  if ((but - e.s > 0) === (r > but)) { r = but; e.v = 0; } e.s = r;
}
