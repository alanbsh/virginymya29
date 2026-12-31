// Construction de la maison. 1 unité = 1 mètre. On marche vers -Z, X = droite, Y = haut.
// tracerMaison() place les pièces et tout ce qu'on peut regarder (sans 3D : sert aussi au plan) ; batirMaison() fabrique la 3D.

function tracerMaison(site) {
  const EP = .5, LARG = 8.4, HAUT = 3.5, OEIL = 1.55, ARCHE = {l: 1.9, h: 2.72}, zones = [], choses = [], pts = [[0, 12.5], [0, 8], [0, 3.5]];
  const ajoute = (z, o) => { o.zone = z; z.choses.push(o); choses.push(o); return o; };
  const mur = (o, x, z, cote) => Object.assign(o, {x, z, ry: cote ? -cote * Math.PI / 2 : 0, nx: -cote || 0, nz: cote ? 0 : 1});
  const jardin = {id: "jardin", nom: "Le jardin", couleur: "#7fae5e", z0: 14, z1: 0, choses: []}; zones.push(jardin);
  ajoute(jardin, {type: "lettre", nom: "La boîte aux lettres", x: 2.6, z: 5.2, y: 1.15, l: .5, h: .5, ry: -.5, nx: Math.sin(-.5), nz: Math.cos(-.5), arret: 8.2, poids: .35});
  for (const [qui, x, z] of [["mya", -1.5, 2.9], ["vicky", 1.55, 2.75], ["bonny", 1.0, 3.5]]) { const m = site.membres.find(m => m.id === qui); if (m) ajoute(jardin, {type: "animal", accueil: true, qui, nom: m.nom, x, z, sol: -.07, y: .7, l: .9, h: 1.1, ry: 0, nx: 0, nz: 1, arret: z + 3.4, poids: 0}); }
  let z0 = -EP, xe = 0, e = 1;
  for (const m of site.membres) {
    const p = PIECES[m.id] || PIECE_NEUVE, L = 9.6, z1 = z0 - L, cp = xe ? e : -e, xs = e * 2.3, z = {id: m.id, nom: m.nom, titre: "Chez " + m.nom, couleur: m.couleur, piece: p, membre: m, z0, z1, L, H: HAUT, xe, xs, e, cp, choses: []}; zones.push(z);
    ajoute(z, mur({type: "membre", m, nom: m.nom, l: 1.3, h: 2.3, y: 1.98, rz: .035 * cp, arret: z0 - .7, poids: 2.4}, cp * LARG / 2, z0 - 3.4, cp));
    if (m.video) { const pay = m.video.paysage; ajoute(z, mur({type: "video", v: m.video, nom: m.video.titre || "Vidéo", l: pay ? 2.5 : 1.22, h: pay ? 1.41 : 2.17, y: pay ? 1.95 : 1.98, arret: z0 - 3.4, poids: 3.2}, -cp * LARG / 2, z0 - 6.1, -cp)); }
    if (p.animal) ajoute(z, {type: "animal", qui: p.animal, nom: m.nom, x: -e * 1.75, z: z1 + 1.75, y: p.decor === "grimpe" ? 1.2 : .75, sol: p.decor === "grimpe" ? .86 : .16, l: .9, h: 1.1, ry: 0, nx: 0, nz: 1, arret: z1 + 3.75, poids: 1.5});
    pts.push([xe, z0], [xe * .75, z0 - 1.4], [-cp * .5, z0 - 3.2], [cp * .35, z0 - 5.2], [e * 1.5, z1 + 2], [xs, z1 + .3]); z0 = z1 - EP; xe = xs; e = -e;
  }
  { // salle vidéo : par groupes de trois, à gauche puis à droite
    const v = site.videos.slice(0, SALLE_VIDEO.combien), g = Math.ceil(v.length / 3), L = 3 + g * 3.5 + 4.6, z1 = z0 - L, xs = e * 2.75, z = {id: "videos", nom: "Les vidéos", titre: "Les vidéos", couleur: SALLE_VIDEO.couleur, piece: SALLE_VIDEO, z0, z1, L, H: 3.9, xe, xs, e, choses: []}; zones.push(z);
    pts.push([xe, z0], [xe * .5, z0 - 1.6]);
    v.forEach((a, i) => { const k = i / 3 | 0, c = (k % 2 ? -1 : 1) * (xe > 0 ? -1 : 1), zz = z0 - 3.3 - k * 3.5 - (i % 3 - 1) * 1.36; ajoute(z, mur({type: "video", v: a, nom: a.titre || "Vidéo du " + a.date, l: 1.16, h: 2.06, y: 2.02, arret: zz + 1.7, poids: 2, serre: .95}, c * LARG / 2, zz, c)); if (i % 3 === 1) pts.push([-c * .7, zz + 1]); });
    if (site.debut) ajoute(z, mur({type: "video", v: site.debut, nom: site.debut.titre, ecran: true, l: 4.2, h: 2.36, y: 2.32, arret: z1 + 5, poids: 2.6}, -e * 1.35, z1, 0));
    pts.push([-e * .2, z1 + 5], [e * 1.9, z1 + 2.2], [xs, z1 + .3]); z0 = z1 - EP; xe = xs;
  }
  const plage = {id: "plage", nom: "La plage", titre: "La plage", couleur: "#f2a65e", z0, z1: z0 - 22, xe, choses: []}; zones.push(plage);
  if (site.plage) ajoute(plage, {type: "photo", nom: "Virginy et Mya sur la plage", img: site.plage, alt: site.plageAlt, l: 3.2, h: 1.8, x: -3.5, y: 1.75, z: z0 - 6.6, ry: .55, nx: Math.sin(.55), nz: Math.cos(.55), arret: z0 - 3, poids: 2.4});
  ajoute(plage, {type: "reseaux", nom: "Suivre la tribu", x: 3, y: 1.75, z: z0 - 10.2, l: 1.7, h: 1.9, ry: -.45, nx: Math.sin(-.45), nz: Math.cos(-.45), arret: z0 - 6.9, poids: 1.9});
  pts.push([xe, z0], [xe * .6, z0 - 2.4], [.3, z0 - 5.4], [0, z0 - 8.5], [0, z0 - 11.6]);
  return {zones, choses, pts, OEIL, EP, LARG, HAUT, ARCHE, plage};
}
// hauteur du sable : plat, puis en pente vers l'eau, avec des dunes sur les côtés
const solPlage = (x, d) => { const c = Math.max(0, Math.abs(x) - 5.5), b = Math.min(1, Math.max(0, d / 6)); return -.055 * Math.max(0, d - 6) + Math.min(2.3, c * c * .035) * b * Math.max(0, 1 - Math.max(0, d - 14) / 14) + (Math.sin(x * 1.3 + d * .7) + Math.sin(d * 1.9 - x * .6)) * .018 * b; };

function batirMaison(T, plan, {fusion, mobile, animaux}) {
  const {zones, LARG: W, EP, ARCHE: A} = plan, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, NUIT = "#0c1a2b", CORAIL = "#ff7f59";
  const scene = new T.Scene(); let graine = 11; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + alea() * (b - a);
  const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const TITRE = 'Grandstander,"TikTok Sans",system-ui,sans-serif', TEXTE = '"TikTok Sans",system-ui,sans-serif';
  const doux = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // ---------- Textures dessinées ----------
  const toile = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
  const texture = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const bruit = (x, w, h, f) => { const d = x.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (alea() - .5) * f; a[i] += n; a[i + 1] += n; a[i + 2] += n; } x.putImageData(d, 0, 0); };
  const gris = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  const nuages = (x, w, h, n, r0, r1, f) => { for (let i = 0; i < n; i++) { const a = alea() * w, b = alea() * h, r = entre(r0, r1), c = alea() < .5 ? 255 : 120; for (const p of [0, w, -w]) for (const q of [0, h, -h]) { if (a + p + r < 0 || a + p - r > w || b + q + r < 0 || b + q - r > h) continue; const g = x.createRadialGradient(a + p, b + q, 0, a + p, b + q, r); g.addColorStop(0, `rgba(${c},${c},${c},${f})`); g.addColorStop(1, `rgba(${c},${c},${c},0)`); x.fillStyle = g; x.fillRect(a + p - r, b + q - r, 2 * r, 2 * r); } } };
  const enduit = texture(toile(512, 512, (x, w, h) => { x.fillStyle = gris(246); x.fillRect(0, 0, w, h); nuages(x, w, h, 60, 40, 120, .018); bruit(x, w, h, 6); }), true);
  const parquet = texture(toile(1024, 1024, (x, w, h) => { const n = 9, l = w / n; for (let i = 0; i < n; i++) { const dec = alea() * h; for (let j = 0; j < 2; j++) { const v = entre(205, 250); for (const q of [-h, 0]) { x.fillStyle = gris(v); x.fillRect(i * l, dec + j * h / 2 + q, l, h / 2); x.fillStyle = "rgba(70,45,25,.35)"; x.fillRect(i * l, dec + j * h / 2 + q, l, 2); } } for (let k = 0; k < 14; k++) { x.fillStyle = `rgba(110,70,35,${entre(.03, .1)})`; x.fillRect(i * l + alea() * l, 0, entre(1, 4), h); } x.fillStyle = "rgba(70,45,25,.4)"; x.fillRect(i * l, 0, 2, h); } bruit(x, w, h, 9); }), true);
  const lambris = texture(toile(256, 64, (x, w, h) => { x.fillStyle = gris(250); x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { x.fillStyle = "rgba(60,70,85,.28)"; x.fillRect(i * w / 2, 0, 3, h); x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(i * w / 2 + 3, 0, 3, h); } }), true);
  const halo = texture(toile(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(.3, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
  const patte = (x, c, X, Y, r) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y + r * .32, r * .5, r * .4, 0, 0, 7); x.fill(); for (const [a, b, q] of [[-.62, -.12, -.35], [-.24, -.52, -.1], [.24, -.52, .1], [.62, -.12, .35]]) { x.beginPath(); x.ellipse(X + a * r, Y + b * r, r * .19, r * .27, q, 0, 7); x.fill(); } };

  // ---------- Lumière précalculée ----------
  // Chaque surface reçoit une carte de lumière calculée ici une seule fois : soleil par les fenêtres, ciel, lampes, ombres sous les meubles.
  function eclairement(x, y, z, n, amb, lampes, cos0 = .12) {
    let r = amb[0], g = amb[1], b = amb[2];
    for (const L of lampes) {
      if (L.soleil) { const c = n.x * L.d.x + n.y * L.d.y + n.z * L.d.z; if (c <= 0) continue; const t = (L.x - x) / L.d.x; if (t < 0) continue; const Y = y + L.d.y * t, Z = z + L.d.z * t, f = .02 + .012 * t; let m = doux(L.y0 - f, L.y0 + f, Y) * (1 - doux(L.y1 - f, L.y1 + f, Y)) * doux(L.z0 - f, L.z0 + f, Z) * (1 - doux(L.z1 - f, L.z1 + f, Z)); if (!m) continue; m *= doux(.02, .02 + 2 * f, Math.abs(Z - (L.z0 + L.z1) / 2)) * doux(.02, .02 + 2 * f, Math.abs(Y - (L.y0 + L.y1) / 2)); r += L.c[0] * m * c; g += L.c[1] * m * c; b += L.c[2] * m * c; continue; }
      const dx = L.p.x - x, dy = L.p.y - y, dz = L.p.z - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1, c = (dx * n.x + dy * n.y + dz * n.z) / d; if (c <= 0) continue;
      const cd = L.d ? -(dx * L.d.x + dy * L.d.y + dz * L.d.z) / d : 1; if (cd <= 0) continue; const E = (L.co === undefined ? cd / (d2 + .5) : doux(L.co, L.ci, cd) / d2) * c; r += L.c[0] * E; g += L.c[1] * E; b += L.c[2] * E;
    }
    return [r, g, b];
  }
  function cuire(l, h, o, u, v, n, lampes, amb, dens, coins, taches) {
    const X = Math.max(8, Math.ceil(l * dens)), Y = Math.max(8, Math.ceil(h * dens)), a = new Uint16Array(X * Y * 4), un = T.DataUtils.toHalfFloat(1), H = T.DataUtils.toHalfFloat;
    for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
      const s = (i + .5) / X * l, t = (j + .5) / Y * h, x = o.x + u.x * s + v.x * t, y = o.y + u.y * s + v.y * t, z = o.z + u.z * s + v.z * t; let ao = 1; for (const d of [s, l - s, t, h - t]) ao *= 1 - coins * Math.exp(-d / .4);
      if (taches) for (const q of taches) ao *= 1 - q.f * Math.exp(-Math.pow(Math.pow((x - q.x) / q.rx, 2) + Math.pow((z - q.z) / q.rz, 2), 1.6));
      const e = eclairement(x, y, z, n, amb, lampes), k = (j * X + i) * 4; for (let c = 0; c < 3; c++) a[k + c] = H(e[c] * ao); a[k + 3] = un;
    }
    const t = new T.DataTexture(a, X, Y, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.channel = 1; t.needsUpdate = true; return t;
  }
  // plaque découpée (une « Shape » de Three.js en mètres) posée dans le plan o + u·s + v·t
  function plaque(formes, l, h, o, u, v, n, motif) {
    const g = new T.ShapeGeometry(formes, 20), P = g.attributes.position, N = P.count, no = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2), I = g.index.array;
    for (let i = 0; i < N; i++) { const s = P.getX(i), t = P.getY(i); P.setXYZ(i, o.x + u.x * s + v.x * t, o.y + u.y * s + v.y * t, o.z + u.z * s + v.z * t); no.set([n.x, n.y, n.z], i * 3); uv.set([s / motif, t / motif], i * 2); uv1.set([s / l, t / h], i * 2); }
    if (u.clone().cross(v).dot(n) < 0) for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; }
    g.setAttribute("normal", new T.BufferAttribute(no, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setAttribute("uv1", new T.BufferAttribute(uv1, 2)); return g;
  }
  const rect = (a, b, c, d) => { const s = new T.Shape(); s.moveTo(a, b); s.lineTo(c, b); s.lineTo(c, d); s.lineTo(a, d); s.closePath(); return s; };
  const arche = (s, c, l, h, y0) => { const r = l / 2; s.lineTo(c - r, y0); s.lineTo(c - r, h - r); s.absarc(c, h - r, r, PI, 0, true); s.lineTo(c + r, y0); }; // entame dans le bord du bas
  const arrondi = (l, h, r) => { const s = new T.Shape(), a = l / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const cadreRond = (l, h, r) => { const g = new T.ShapeGeometry(arrondi(l, h, r), 8), P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, P.getX(i) / l + .5, P.getY(i) / h + .5); return g; };
  const dalle = (l, h, r, e) => new T.ExtrudeGeometry(arrondi(l, h, r), {depth: e - .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 6});

  // ---------- Reflet du parquet ----------
  const reflet = {uMiroir: {value: null}, uMat: {value: new T.Matrix4()}, uForce: {value: 0}};
  function brillant(m, force) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, reflet, {uBrille: {value: force}});
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uMat; varying vec4 vMir; varying vec3 vPos;").replace("#include <project_vertex>", "#include <project_vertex>\nvPos=(modelMatrix*vec4(transformed,1.)).xyz; vMir=uMat*vec4(vPos,1.);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uMiroir; uniform float uForce,uBrille; varying vec4 vMir; varying vec3 vPos;").replace("#include <opaque_fragment>", `
        if(uForce>0.){ vec2 q=vMir.xy/vMir.w; vec3 vue=cameraPosition-vPos; float f=pow(1.-clamp(vue.y/length(vue),0.,1.),2.6); vec2 e=vec2(.005,.010);
          vec3 c=texture2D(uMiroir,q,2.2).rgb*.3+(texture2D(uMiroir,q+e*vec2(1.,.6),2.6).rgb+texture2D(uMiroir,q-e*vec2(1.,.6),2.6).rgb+texture2D(uMiroir,q+e*vec2(-.6,1.6),2.6).rgb+texture2D(uMiroir,q-e*vec2(-.6,1.6),2.6).rgb)*.175;
          outgoingLight=mix(outgoingLight,min(c,vec3(1.4)),mix(.03,.5,f)*uForce*uBrille); }
        #include <opaque_fragment>`); }; return m;
  }

  // ---------- Objets : colorés et éclairés sommet par sommet ----------
  const matObjets = new T.MeshBasicMaterial({vertexColors: true}), VN = V(0, 0, 0);
  function peindre(g, coul, lum, sale = 0) { // lum(x,y,z,n) → éclairement
    if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(P.count * 3), c = typeof coul === "string" ? lin(coul) : coul;
    for (let i = 0; i < P.count; i++) { VN.set(N.getX(i), N.getY(i), N.getZ(i)); const e = lum(P.getX(i), P.getY(i), P.getZ(i), VN), s = 1 - sale * alea(); a[i * 3] = c[0] * e[0] * s; a[i * 3 + 1] = c[1] * e[1] * s; a[i * 3 + 2] = c[2] * e[2] * s; }
    for (const k in g.attributes) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.setAttribute("color", new T.BufferAttribute(a, 3)); return g;
  }
  const place = (g, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), typeof s === "number" ? V(s, s, s) : V(...s)));
  const boite = (l, h, p, r = 0) => r ? new T.ExtrudeGeometry(arrondi(l - r * .4, h - r * .4, r), {depth: p - r * .4, bevelEnabled: true, bevelSize: r * .2, bevelThickness: r * .2, bevelSegments: 3, curveSegments: 5}).translate(0, 0, -(p - r * .4) / 2) : new T.BoxGeometry(l, h, p, Math.ceil(l / .8), Math.ceil(h / .8), Math.ceil(p / .8));
  const cyl = (r, R, h, n = 28) => new T.CylinderGeometry(r, R, h, n), bille = (r, n = 24) => new T.SphereGeometry(r, n, n * .7 | 0);

  const quad = new T.PlaneGeometry(1, 1), X = V(1, 0, 0), Yv = V(0, 1, 0), Z = V(0, 0, 1), nX = V(-1, 0, 0), nY = V(0, -1, 0), nZ = V(0, 0, -1);
  const cliquables = [], anims = [], vivants = [], attente = new T.MeshBasicMaterial({color: 0x1d3550});
  const plat = (l, h, dessin, px = 220) => { const t = texture(toile(Math.round(l * px), Math.round(h * px), (x, w, H) => dessin(x, w, H, px))); return new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false})); };
  const ajuster = (x, t, poids, c, max, police = TITRE) => { do { x.font = `${poids} ${c}px ${police}`; c -= 3; } while (x.measureText(t).width > max && c > 14); return c + 3; };
  const lignes = (x, t, max) => { const o = []; let l = ""; for (const m of t.split(" ")) { const e = l ? l + " " + m : m; if (x.measureText(e).width > max && l) { o.push(l); l = m; } else l = e; } if (l) o.push(l); return o; };
  const pastille = (x, a, b, l, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, l, h, r); x.fill(); };

  // ---------- Ciel : le matin au jardin, le soir à la plage ----------
  const ciel = new T.Mesh(new T.SphereGeometry(420, 48, 32), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, uniforms: {uSoir: {value: 0}, uT: {value: 0}}, vertexShader: "varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `
    varying vec3 vD; uniform float uSoir,uT; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float b(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*b(p); p=p*2.03+7.1; a*=.5; } return s; }
    void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
      vec3 j=mix(vec3(.66,.84,.95),vec3(.13,.38,.75),pow(y,.55)); vec3 s=mix(vec3(1.05,.42,.13),vec3(.72,.20,.17),smoothstep(0.,.16,y)); s=mix(s,vec3(.20,.13,.27),smoothstep(.10,.42,y)); s=mix(s,vec3(.05,.07,.17),smoothstep(.35,.95,y));
      vec3 S=normalize(vec3(.045,.075,-1.)); float m=max(dot(d,S),0.); s+=vec3(1.2,.55,.16)*pow(m,60.)*.55+vec3(1.,.42,.12)*pow(m,7.)*.32+vec3(6.,3.7,1.5)*smoothstep(.99945,.99965,m);
      vec2 q=d.xz/(d.y+.12); float n=fb(q*vec2(.9,1.6)+uT*.006), k=smoothstep(.52,.80,n)*smoothstep(.02,.2,d.y); j=mix(j,vec3(1.),k*.85);
      float r=fb(vec2(q.x*.5,q.y*2.6)+uT*.004); s=mix(s,vec3(1.1,.46,.24),smoothstep(.52,.8,r)*smoothstep(.02,.12,d.y)*(1.-smoothstep(.3,.7,d.y))*.75);
      gl_FragColor=vec4(mix(j,s,uSoir),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})); ciel.renderOrder = -5; ciel.frustumCulled = false; scene.add(ciel);

  // ---------- Pelouse, visible aussi par les fenêtres ----------
  const herbe = texture(toile(512, 512, (x, w, h) => { x.fillStyle = "#7da453"; x.fillRect(0, 0, w, h); nuages(x, w, h, 60, 30, 90, .06); for (let i = 0; i < 9000; i++) { const a = alea() * w, b = alea() * h; x.strokeStyle = ["#8fb863", "#6b9445", "#9cc46f", "#5f873c"][alea() * 4 | 0]; x.globalAlpha = .55; x.beginPath(); x.moveTo(a, b); x.lineTo(a + entre(-3, 3), b - entre(4, 10)); x.stroke(); } x.globalAlpha = 1; }), true);
  const plage = zones[zones.length - 1], pel = new T.PlaneGeometry(160, 60 - plage.z0); { const u = pel.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 80, u.getY(i) * (60 - plage.z0) / 2); }
  const pelouse = new T.Mesh(pel, new T.MeshBasicMaterial({map: herbe, color: 0xf2f2e6})); pelouse.rotation.x = -PI / 2; pelouse.position.set(0, -.14, (60 + plage.z0) / 2); scene.add(pelouse);

  // ---------- Panneaux, photos, vidéos ----------
  const geoLecture = (() => { const d = peindre(new T.CircleGeometry(.13, 32), CORAIL, () => [1, 1, 1]), s = new T.Shape(); s.moveTo(-.035, -.052); s.lineTo(-.035, .052); s.lineTo(.06, 0); return fusion([d, peindre(new T.ShapeGeometry(s).translate(0, 0, .004), NUIT, () => [1, 1, 1])]); })();
  function cartelVideo(o) { const l = o.l, h = o.ecran ? .5 : .42; return texture(toile(o.ecran ? 1200 : 560, Math.round((o.ecran ? 1200 : 560) * h / l), (x, w, H) => {
    pastille(x, 0, 0, w, H, 34, NUIT); x.fillStyle = "#fff"; const v = o.v; let c = o.ecran ? 64 : 47; if (v.titre) { let m; do { x.font = `700 ${c}px ${TEXTE}`; m = lignes(x, v.titre, w - 56); c -= 3; } while (m.length > (o.ecran ? 1 : 2) && c > 26); m = m.slice(0, 2); let y = (H - (v.date ? 38 : 0) - (m.length - 1) * (c + 6)) / 2 + c * .36; for (const t of m) { x.fillText(t, 28, y, w - 56); y += c + 6; } if (v.date) { x.fillStyle = "#a5d4f5"; x.font = `500 31px ${TEXTE}`; x.fillText(v.date, 28, H - 24); } }
    else { x.font = `700 47px ${TEXTE}`; x.fillText(v.date || "Vidéo", 28, H / 2 + 16); } })); }
  function accrocher(o, g, lum) {
    const og = new T.Group(); og.position.set(o.x, o.y, o.z); og.rotation.set(0, o.ry, o.rz || 0, "YXZ"); g.add(og); o.groupe = og; og.updateMatrixWorld(true);
    const M = og.matrixWorld, b = o.type === "membre" || o.type === "photo" ? .075 : .05, coin = o.type === "membre" ? .13 : .1, objets = [];
    objets.push(peindre(dalle(o.l + 2 * b, o.h + 2 * b, coin + b * .7, .045).applyMatrix4(M), o.type === "video" ? NUIT : "#ffffff", lum));
    const ph = new T.Mesh(cadreRond(o.l, o.h, coin), attente); ph.position.z = .05; ph.userData.o = o; og.add(ph); o.toile = ph; cliquables.push(ph);
    if (o.type === "video") { const p = new T.Mesh(geoLecture, matObjets); p.position.set(o.l / 2 - .2, o.h / 2 - .2, .056); if (o.ecran) p.scale.setScalar(1.7), p.position.set(o.l / 2 - .32, o.h / 2 - .32, .056); og.add(p); const h = o.ecran ? .5 : .42, c = new T.Mesh(new T.PlaneGeometry(o.l, h), new T.MeshBasicMaterial({color: 0x1d3550, transparent: true})); c.position.set(0, -o.h / 2 - b - h / 2 - .05, .054); c.userData.o = o; og.add(c); cliquables.push(c); o.cartel = c; o.faireCartel = () => cartelVideo(o); }
    o.centre = V(o.x, o.y, o.z); return objets;
  }

  // ---------- Pièces intérieures ----------
  const soubH = .98;
  function interieur(z) {
    const g = new T.Group(); z.groupe = g; scene.add(g); const {z0, z1, L, H, piece: P, e, xe, xs} = z, video = z.id === "videos", x0 = -W / 2, x1 = W / 2, cz = (z0 + z1) / 2, coul = lin(z.couleur), blanc = [.93, .92, .89], sol = lin(P.sol), objets = [], lampes = [], taches = [];
    z.sols = []; z.murs = [];
    // fenêtres : une du côté du soleil, une en face
    const fen = video ? [] : [{c: -z.cp, z: z0 - 2.35, l: 1.7, y0: 1.12, y1: 2.55, soleil: true}, {c: z.cp, z: z0 - 7.1, l: 1.5, y0: 1.12, y1: 2.55}];
    for (const f of fen) { const xw = f.c * (W / 2 + .3), k = f.soleil ? 1 : .6; lampes.push({p: V(f.c * W / 2, 1.85, f.z), d: V(-f.c, 0, 0), c: [3.6 * k, 4 * k, 4.4 * k]}); if (f.soleil) lampes.push({soleil: true, d: V(f.c * .72, .62, -.3).normalize(), x: xw, y0: f.y0, y1: f.y1, z0: f.z - f.l / 2, z1: f.z + f.l / 2, c: [2.1, 1.78, 1.25]}, {p: V(f.c * (W / 2 - 1.9), .05, f.z + .5), d: Yv, c: [2.2, 1.7, 1.1]}); }
    const susp = video ? [] : [[0, z0 - L * .52]]; for (const [a, b] of susp) lampes.push({p: V(a, 2.55, b), c: [2.6, 2.3, 1.8]});
    if (video) { for (let k = 0; k < Math.round(L / 2.6); k++) lampes.push({p: V((k % 2 ? 1 : -1) * 1.9, 3.35, z0 - 1.3 - k * 2.6), c: [2.5, 1.8, 1.05]}); const s = z.choses.find(o => o.ecran); if (s) lampes.push({p: V(s.x, s.y, z1 + .1), d: Z, c: [3.4, 3.6, 4.2]}); for (const o of z.choses) if (!o.ecran) lampes.push({p: V(o.x + o.nx * .06, o.y, o.z), d: V(o.nx, 0, 0), c: [.5, .52, .55]}); }
    const amb = video ? [.36, .37, .42] : melange([1, 1, 1], coul, .10).map((v, i) => v * [.80, .79, .775][i]);
    const lum = (x, y, zz, n) => eclairement(x, y, zz, n, amb.map(a => a * (.72 + .28 * Math.min(1, y / .5)) * (n.y < -.5 ? .6 : n.y > .5 ? 1.12 : 1)), lampes); z.lum = lum;
    const met = (geo, c, sale) => objets.push(peindre(geo, c, lum, sale)), tache = (x, zz, rx, rz = rx, f = .5) => taches.push({x, z: zz, rx, rz, f});

    decorer(z, met, tache, g, lum);

    const dens = mobile ? 6 : 10, surf = (formes, l, h, o, u, v, n, c, map, motif, k = 1, tch) => { const m = new T.MeshBasicMaterial({map, color: new T.Color(...c), lightMap: cartes(l, h, o, u, v, n, k, tch), lightMapIntensity: PI, dithering: true}), q = new T.Mesh(plaque(formes, l, h, o, u, v, n, motif), m); q.matrixAutoUpdate = false; g.add(q); return q; };
    let cle = "", carte = null; const cartes = (l, h, o, u, v, n, k, tch) => { const c = [o.x, o.y, o.z, n.x, n.y, n.z].join(); if (c !== cle) { cle = c; carte = cuire(l, h, o, u, v, n, lampes, amb.map(a => a * k), dens, .2, tch); } return carte; };
    const pan = (l, o, u, n, porte, trous) => { // un mur : soubassement clair, couleur au-dessus
      const bas = [], s = new T.Shape(); s.moveTo(0, soubH); if (porte === null) bas.push(rect(0, 0, l, soubH)); else { bas.push(rect(0, 0, porte - A.l / 2, soubH), rect(porte + A.l / 2, 0, l, soubH)); arche(s, porte, A.l, A.h, soubH); } s.lineTo(l, soubH); s.lineTo(l, H); s.lineTo(0, H); s.closePath();
      for (const t of trous) { const p = new T.Path(); p.moveTo(t[0], t[2]); p.lineTo(t[0], t[3]); p.lineTo(t[1], t[3]); p.lineTo(t[1], t[2]); p.closePath(); s.holes.push(p); }
      z.murs.push(surf([s], l, H, o, u, Yv, n, coul, enduit, 2), surf(bas, l, H, o, u, Yv, n, video ? lin("#1a3350") : blanc, lambris, .5));
    };
    const tr = c => fen.filter(f => f.c === c).map(f => { const a = c < 0 ? z0 - f.z : f.z - z1; return [a - f.l / 2, a + f.l / 2, f.y0, f.y1]; });
    pan(L, V(x0, 0, z0), nZ, X, null, tr(-1)); pan(L, V(x1, 0, z1), Z, nX, null, tr(1)); pan(W, V(x0, 0, z1), X, Z, xs - x0, []); pan(W, V(x1, 0, z0), nX, nZ, x1 - xe, []);
    surf([rect(0, 0, W, L)], W, L, V(x0, H, z1), X, Z, nY, video ? lin("#16283d") : [.95, .94, .92], enduit, 3, 1.1);
    const so = surf([rect(0, 0, W, L)], W, L, V(x0, 0, z0), X, nZ, Yv, sol, parquet, 2.2, 1.08, taches); brillant(so.material, video ? .8 : .62); z.sols.push(so);

    // moulures, plinthes, poutres
    const bande = (y, h, ep, c) => { for (const s of [-1, 1]) met(boite(ep, h, L).translate(s * (W / 2 - ep / 2), y, cz), c); for (const [zz, po, n] of [[z1 + ep / 2, xs], [z0 - ep / 2, xe]]) if (y > A.h) met(boite(W, h, ep).translate(0, y, zz), c); else { const a = po - A.l / 2 - x0 - .09, b = x1 - po - A.l / 2 - .09; if (a > .05) met(boite(a, h, ep).translate(x0 + a / 2, y, zz), c); if (b > .05) met(boite(b, h, ep).translate(x1 - b / 2, y, zz), c); } };
    const bc = video ? "#22405f" : "#fbfaf6"; bande(.07, .14, .025, bc); bande(soubH, .05, .03, bc); bande(H - .05, .1, .05, bc);
    if (!video) for (let k = 1; k < 5; k++) met(boite(W, .15, .13).translate(0, H - .075, z0 - k * L / 5), "#c9a277");
    // fenêtres : embrasure, croisillons, appui, rideaux
    for (const f of fen) { const c = f.c, m = (f.y0 + f.y1) / 2, h = f.y1 - f.y0, xm = c * (W / 2 + .15); for (const s of [-1, 1]) met(boite(.34, h, .02).translate(xm, m, f.z + s * (f.l / 2 + .01)), "#ffffff"); for (const s of [-1, 1]) met(boite(.34, .02, f.l).translate(xm, m + s * (h / 2 + .01), f.z), "#ffffff");
      const xf = c * (W / 2 + .2); for (const [l, q, y, zz] of [[.05, h, m, f.z], [.05, h, m, f.z - f.l / 2 + .03], [.05, h, m, f.z + f.l / 2 - .03]]) met(new T.BoxGeometry(.05, q, l + .015).translate(xf, y, zz), "#ffffff"); for (const y of [m, f.y0 + .03, f.y1 - .03]) met(new T.BoxGeometry(.05, .06, f.l).translate(xf, y, f.z), "#ffffff");
      met(boite(.2, .04, f.l + .24).translate(c * (W / 2 - .06), f.y0 - .02, f.z), "#ffffff"); met(cyl(.014, .014, f.l + .9, 10).rotateX(PI / 2).translate(c * (W / 2 - .1), f.y1 + .2, f.z), "#b98f5e");
      for (const s of [-1, 1]) { const r = new T.PlaneGeometry(.42, 1.95, 36, 4), Q = r.attributes.position; for (let i = 0; i < Q.count; i++) { const a = Q.getX(i), y = Q.getY(i), k = 1 - .18 * Math.exp(-Math.pow((y + .35) / .4, 2)); Q.setXYZ(i, a * k, y, Math.sin((a + .21) * 62) * .026); } r.computeVertexNormals(); r.rotateY(-c * PI / 2).translate(c * (W / 2 - .1), f.y1 + .2 - .975, f.z + s * (f.l / 2 + .2)); const c2 = melange(coul, [1, 1, 1], .72); objets.push(peindre(r.clone(), c2, lum)); const v = r.clone(); v.index && v.setIndex([...v.index.array].reverse()); objets.push(peindre(v, c2, lum)); } }
    for (const [a, b] of susp) { met(cyl(.008, .008, H - 2.95, 6).translate(a, (H + 2.95) / 2, b), NUIT); const c = lum(a, 1, b, Yv); met(cyl(.07, .32, .3, 40).translate(a, 2.8, b), melange(coul, [1, 1, 1], .35)); const d = new T.Mesh(new T.SphereGeometry(.1, 20, 14), new T.MeshBasicMaterial({color: new T.Color(2.4, 2, 1.35)})); d.position.set(a, 2.66, b); g.add(d); }

    passage(z, g, met, zones[zones.indexOf(z) + 1]);
    for (const o of z.choses) {
      if (o.type === "animal") poserAnimal(o, g); else objets.push(...accrocher(o, g, lum));
    }
    const om = new T.Mesh(fusion(objets), matObjets); om.matrixAutoUpdate = false; g.add(om); z.murs.push(om);
  }
  function passage(z, g, met, suite) { // arche vers la suite, avec sa pancarte
    const {z1, xs} = z, N = 40, r = A.l / 2, prof = [[-r, 0], [-r, A.h - r]]; for (let i = 1; i < N; i++) { const a = PI - i / N * PI; prof.push([Math.cos(a) * r, A.h - r + Math.sin(a) * r]); } prof.push([r, A.h - r], [r, 0]);
    const p = []; for (let i = 0; i < prof.length - 1; i++) { const [a, b] = prof[i], [c, d] = prof[i + 1], za = z1 + .01, zb = z1 - EP - .01; p.push(a, b, za, a, b, zb, c, d, za, c, d, za, a, b, zb, c, d, zb); }
    const j = new T.BufferGeometry(); j.setAttribute("position", new T.Float32BufferAttribute(p, 3)); j.computeVertexNormals(); { const n = j.attributes.normal, q = j.attributes.position; if (n.getX(0) < 0) for (let i = 0; i < q.count; i += 3) { const a = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...a); } j.computeVertexNormals(); }
    met(j.translate(xs, 0, 0), "#f3eee4"); met(boite(A.l, .02, EP + .02).translate(xs, -.004, z1 - EP / 2), "#a9835c");
    const s = new T.Shape(), R = r + .13; s.moveTo(-R, 0); s.lineTo(-R, A.h - r); s.absarc(0, A.h - r, R, PI, 0, true); s.lineTo(R, 0); s.lineTo(r, 0); s.lineTo(r, A.h - r); s.absarc(0, A.h - r, r, 0, PI, false); s.lineTo(-r, 0); s.closePath();
    met(new T.ExtrudeGeometry(s, {depth: .045, bevelEnabled: false, curveSegments: 24}).translate(xs, 0, z1), z.id === "videos" ? "#f2a65e" : "#ffffff");
    if (suite) { const t = plat(1.7, .4, (x, w, h) => { pastille(x, 4, 4, w - 8, h - 8, h / 2 - 4, NUIT); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, suite.titre, 800, h * .6, w - 60); x.fillText(suite.titre, w / 2, h * .56); }); t.position.set(xs, z.H > 3.6 ? 3.2 : 3.1, z1 + .06); t.rotation.z = z.e * .025; g.add(t); }
  }

  // ---------- Animaux ----------
  function poserAnimal(o, g, dos) {
    const a = animaux.copie(o.qui); if (!a) return; if (!dos) a.scale.multiplyScalar(o.qui === "bonny" ? 1.35 : 1.28); const ha = a.userData.haut * (dos ? 1 : o.qui === "bonny" ? 1.35 : 1.28); a.position.set(o.x, o.sol, o.z); a.rotation.y = dos ? PI + (o.tourne || 0) : -Math.atan2(o.x, 4.5); g.add(a); o.corps = a; o.centre = V(o.x, o.sol + ha * .78, o.z); o.y = o.centre.y; vivants.push(o);
    if (!dos) { const c = new T.Mesh(new T.CylinderGeometry(.34, .36, ha, 10), new T.MeshBasicMaterial({visible: false})); c.position.set(o.x, o.sol + ha / 2, o.z); c.userData.o = o; g.add(c); cliquables.push(c); }
  }

  // ---------- Décors de chaque pièce ----------
  function tapis(z, x, zz, R, c, met) { const n = 5; for (let i = 0; i < n; i++) met(new T.RingGeometry(R * i / n, R * (i + 1) / n, 64, 1).rotateX(-PI / 2).translate(x, .012, zz), c[i % c.length], .05); met(cyl(R + .008, R + .008, .012, 64).translate(x, .005, zz), c[0]); }
  const pot = (met, x, z, s, y = 0) => { met(place(cyl(.17, .12, .3), x, y + .15 * s, z, 0, 0, 0, s), "#f6f1e8"); for (let i = 0; i < 15; i++) { const a = i * 2.4, k = .35 + (i % 5) * .13, f = new T.SphereGeometry(1, 10, 8); f.scale(.055, .24, .012); f.translate(0, .24, 0); met(place(f, x + Math.cos(a) * .04 * s, y + .28 * s, z + Math.sin(a) * .04 * s, a, k, 0, s * (1 + (i % 3) * .3)), i % 2 ? "#4f8a4d" : "#6ba75c"); } };
  function pampas(met, x, z, y = 0) { met(place(new T.LatheGeometry([[0, 0], [.12, 0], [.17, .16], [.1, .38], [.06, .46], [.075, .5]].map(p => new T.Vector2(...p)), 32), x, y, z), "#e9ddcb"); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = .1 + (i % 4) * .07, h = .75 + (i % 3) * .16, d = new T.Euler(k, a, 0, "YXZ"), q = V(0, h, 0).applyEuler(d); met(place(cyl(.005, .005, h, 5).translate(0, h / 2, 0), x, y + .42, z, a, k), "#c8a878"); const f = new T.SphereGeometry(1, 10, 10); f.scale(.05, .22, .05); met(place(f, x + q.x, y + .42 + q.y, z + q.z, a, k), i % 2 ? "#ead2ae" : "#d9b98d", .25); } }
  function canape(met, x, z, ry, c, coussins) { const q = (g, a, b, d, k) => { const m = g.translate(a, b, d); met(place(m, x, 0, z, ry), k); }; q(boite(2.1, .3, .85, .1), 0, .3, 0, c); for (const s of [-1, 1]) { q(boite(.88, .17, .7, .07), s * .45, .5, .06, c); q(boite(.2, .56, .88, .08), s * 1.06, .42, 0, c); q(cyl(.025, .02, .16, 10), s * .92, .08, .3, "#a9835c"); q(cyl(.025, .02, .16, 10), s * .92, .08, -.3, "#a9835c"); } q(boite(2.1, .62, .2, .09), 0, .66, -.36, c); coussins.forEach((k, i) => { const g = boite(.42, .42, .13, .1); g.rotateX(-.25); g.rotateZ((i % 2 ? 1 : -1) * .12); q(g, [-.68, -.3, .66][i], .79, -.15 + i * .02, k); }); }
  function decorer(z, met, tache, g, lum) {
    const {z0, z1, L, e, cp, xe, piece: P} = z, xa = -e * 1.75, za = z1 + 1.75, t = z.id === "videos" ? null : z.membre;
    if (t) { // le prénom en grand et les étiquettes, comme sur sa page
      const LP = xe ? 4.5 : 3.05, XP = xe ? -e * 1.62 : -e * .42, n = plat(LP, 1.75, (x, w, h, px) => { x.fillStyle = NUIT; x.textAlign = "center"; const c = ajuster(x, t.nom, 800, px * 1.42, w - 20); x.fillText(t.nom, w / 2, h * .5 + c * .3); if (t.sous) { x.font = `700 ${px * .2}px ${TEXTE}`; } }); n.position.set(XP, 2.6, z1 + .012); n.rotation.z = .02 * e; g.add(n);
      const et = plat(LP, .8, (x, w, h, px) => { x.textBaseline = "middle"; const mots = [t.sous, ...t.etiquettes].filter((m, i, a) => m && a.indexOf(m) === i && !(i && t.sous && t.sous.includes(m))); let q = 1.08, li, H, ec; do { q -= .08; x.font = `700 ${px * .17 * q}px ${TEXTE}`; H = px * .32 * q; ec = px * .1 * q; li = [[]]; let l = 0; for (const m of mots) { const k = x.measureText(m).width + px * .3 * q; if (l + k > w && l) { li.push([]); l = 0; } li[li.length - 1].push([m, k]); l += k + ec; } } while (li.length > 2 && q > .6); li.slice(0, 2).forEach((r, j) => { let a = (w - r.reduce((s, q) => s + q[1] + ec, -ec)) / 2; r.forEach(([m, k], i) => { x.save(); x.translate(a + k / 2, H * .62 + j * (H + ec * .7)); x.rotate((i + j) % 2 ? .02 : -.028); pastille(x, -k / 2, -H / 2, k, H, H / 2, NUIT); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(m, 0, 2); x.restore(); a += k + ec; }); }); }); et.position.set(XP, 1.36, z1 + .014); g.add(et);
    }
    if (P.decor === "salon") { canape(met, xa, za - .75, 0, "#f3eadc", ["#ff7f59", "#a5d4f5", "#f9b0b8"]); tache(xa, za - .7, 1.35, .75, .6); tapis(z, xa + e * .2, za + .55, 1.25, P.tapis, met); pampas(met, -e * 3.7, z1 + .5); tache(-e * 3.7, z1 + .5, .3); pot(met, cp * 3.7, z0 - 5.6, 1.5); tache(cp * 3.7, z0 - 5.6, .4);
      met(boite(.9, .05, .5, .04).rotateX(0).translate(xa + e * .1, .4, za + .5), "#c9a277"); for (const a of [-1, 1]) for (const b of [-1, 1]) met(cyl(.02, .014, .38, 10).translate(xa + e * .1 + a * .36, .19, za + .5 + b * .18), "#c9a277"); tache(xa + e * .1, za + .5, .55, .35, .4); met(place(cyl(.045, .036, .09), xa + e * .3, .47, za + .5), CORAIL); met(place(bille(.028), xa - e * .12, .455, za + .48), "#ffffff"); }
    if (P.decor === "panier") { tapis(z, xa, za, 1.3, P.tapis, met); met(place(new T.TorusGeometry(.6, .1, 18, 56).rotateX(PI / 2), xa, .1, za), "#5c9fcf"); met(place(cyl(.6, .6, .16, 48), xa, .08, za), "#fff6ec"); tache(xa, za, .88, .88, .55);
      const xm = cp * (W / 2 - .15), zz = z0 - 5.35; met(boite(.28, .045, 1).translate(xm, 1.45, zz), "#c9a277"); // étagère : coupe et cocardes
      met(place(new T.LatheGeometry([[0, 0], [.075, 0], [.075, .03], [.02, .05], [.018, .12], [.07, .17], [.095, .27], [.1, .32]].map(p => new T.Vector2(...p)), 40), xm, 1.475, zz + .22, 0, 0, 0, 1.15), "#f0bd4e"); for (const s of [-1, 1]) met(place(new T.TorusGeometry(.045, .01, 10, 24), xm, 1.755, zz + .22 + s * .125, PI / 2), "#f0bd4e");
      for (const [k, c] of [[-.12, "#ff7f59"], [-.36, "#5c9fcf"]]) { const X2 = xm - cp * .04, q = zz + k; for (let i = 0; i < 16; i++) met(place(boite(.05, .035, .012), X2, 1.64 + Math.sin(i / 16 * 2 * PI) * .075, q + Math.cos(i / 16 * 2 * PI) * .075, PI / 2, 0, i / 16 * 2 * PI), c); met(place(cyl(.062, .062, .02, 28).rotateZ(PI / 2), X2 - cp * .012, 1.64, q), "#fff6ec"); for (const s of [-1, 1]) met(place(boite(.01, .17, .045), X2, 1.53, q + s * .028, 0, s * .16), c); }
      met(place(new T.SphereGeometry(.09, 20, 14, 0, 7, 0, 1.7).rotateX(PI), cp * 3.1, .09, z1 + .8, 0, 0, 0, [1.4, 1, 1.4]), CORAIL); pot(met, -e * 3.75, z1 + .5, 1.3); tache(-e * 3.75, z1 + .5, .4); tache(cp * 3.1, z1 + .8, .2); }
    if (P.decor === "jeux") { tapis(z, xa, za, 1.3, P.tapis, met); met(place(cyl(.5, .52, .15, 48), xa, .075, za), "#fff3e2"); tache(xa, za, .7, .7, .5);
      const xb = cp * 2.9, zb = z0 - 6.1; for (const s of [-1, 1]) { met(cyl(.028, .028, .85, 14).translate(xb, .43, zb + s * .55), s > 0 ? "#ffffff" : CORAIL); met(boite(.42, .05, .1, .03).translate(xb, .03, zb + s * .55), "#5c9fcf"); tache(xb, zb + s * .55, .22, .12, .4); } for (let i = 0; i < 5; i++) met(cyl(.02, .02, .22, 12).rotateX(PI / 2).translate(xb, .5, zb + (i - 2) * .22), i % 2 ? "#ffffff" : CORAIL);
      for (const [a, b, r, c] of [[xa + e * .95, za + .75, .075, "#c9dd3f"], [xa - e * .85, za + .95, .06, CORAIL], [xb - cp * .8, zb + 1.1, .11, "#5c9fcf"], [cp * 3.6, z0 - 4.95, .075, "#c9dd3f"], [cp * 1.4, z0 - 7.6, .06, "#f9b0b8"]]) { met(bille(r).translate(a, r, b), c); tache(a, b, r * 1.5, r * 1.5, .55); } met(place(new T.TorusGeometry(.12, .032, 14, 36).rotateX(PI / 2), xa + e * .75, .035, za + 1.15), "#a5d4f5"); tache(xa + e * .75, za + 1.15, .2, .2, .35); pot(met, -e * 3.75, z1 + .5, 1.3); tache(-e * 3.75, z1 + .5, .4); }
    if (P.decor === "grimpe") { tapis(z, xa, za, 1.3, P.tapis, met); const poteau = (x, y, zz, h, r = .055) => { met(cyl(r, r, h, 20).translate(x, y + h / 2, zz), "#d8b98c"); for (let i = 0; i < h / .045; i++) met(new T.TorusGeometry(r + .002, .006, 5, 20).rotateX(PI / 2).translate(x, y + .02 + i * .045, zz), "#c4a070"); };
      met(boite(1.1, .07, .8, .06).translate(xa, .04, za - .1), "#fffaf4"); poteau(xa - .32, .07, za - .25, .72); poteau(xa + .3, .07, za - .05, .72); met(place(cyl(.4, .4, .07, 40), xa, .825, za), "#e8788a"); met(boite(.36, .3, .34, .05).translate(xa + .3, .23, za - .22), "#f9d5d9"); met(place(new T.CircleGeometry(.1, 28), xa + .3, .24, za - .04), NUIT); poteau(xa - e * .36, .86, za - .42, .34, .045); met(place(cyl(.2, .2, .05, 32), xa - e * .36, 1.2, za - .42), "#f9b0b8"); tache(xa, za - .1, .75, .6, .6);
      for (let i = 0; i < 4; i++) { const y = .85 + i * .42 - (i % 2) * .1, q = z0 - 5.15 - (i % 2) * .62; met(boite(.3, .04, .5, .03).translate(cp * (W / 2 - .15), y, q), "#c9a277"); met(boite(.27, .03, .46, .03).translate(cp * (W / 2 - .15), y + .035, q), i % 2 ? "#fffaf4" : "#e8788a"); } // son mur d'escalade
      for (const [a, b, r, c] of [[xa + e * 1, za + .8, .09, "#a5d4f5"], [xa - e * .8, za + .95, .075, "#f2a65e"], [cp * 3.2, z0 - 7.9, .09, "#e8788a"]]) { met(bille(r).translate(a, r, b), c); for (let i = 0; i < 7; i++) met(place(new T.TorusGeometry(r * .99, .005, 5, 32), a, r, b, i * .45, i * .8), melange(lin(c), [1, 1, 1], .35)); tache(a, b, r * 1.5, r * 1.5, .5); } }
    if (z.id === "videos") { const s = z.choses.find(o => o.ecran); if (s) { canape(met, s.x, z1 + 2.7, PI, "#5b7fa6", [CORAIL, "#f9b0b8", "#a5d4f5"]); tache(s.x, z1 + 2.7, 1.35, .75, .6); tapis(z, s.x, z1 + 1.9, 1.7, P.tapis, met); met(boite(s.l + 1, .32, .4, .05).translate(s.x, .2, z1 + .24), "#c9a277"); }
      const n = Math.floor(L / 1.6), am = [], fil = []; for (let k = 0; k < n; k++) { const a = k % 2 ? -1 : 1, p = V(a * 4.05, 3.65, z0 - .5 - k * 1.6), q = V(-a * 4.05, 3.65, z0 - .5 - (k + 1) * 1.6); for (let i = 0; i < 14; i++) { const t0 = i / 14, f = u => p.clone().lerp(q, u).setY(3.65 - Math.sin(u * PI) * .45); fil.push(f(t0), f(t0 + 1 / 14)); if (i % 2) am.push(f(t0).add(V(0, -.05, 0))); } }
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(fil), new T.LineBasicMaterial({color: 0x0a1420}))); const b = new T.InstancedMesh(new T.SphereGeometry(.034, 12, 9), new T.MeshBasicMaterial({color: new T.Color(3, 1.9, .85)}), am.length), m = new T.Matrix4(); am.forEach((p, i) => b.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z))); b.frustumCulled = false; g.add(b);
      const pg = new T.BufferGeometry().setFromPoints(am); g.add(new T.Points(pg, new T.PointsMaterial({size: .42, map: halo, color: new T.Color(.55, .32, .12), transparent: true, blending: T.AdditiveBlending, depthWrite: false}))); }
  }

  // ---------- Jardin et façade ----------
  function exterieur(z) {
    const g = new T.Group(); z.groupe = g; scene.add(g); z.sols = []; z.murs = []; const S = V(-.5, .72, .55).normalize(), lum = (x, y, zz, n) => { const d = Math.max(0, n.dot(S)); return [.42 + d * .78 + Math.max(0, n.y) * .08, .46 + d * .72 + Math.max(0, n.y) * .1, .54 + d * .58 + Math.max(0, n.y) * .13]; }; z.lum = lum;
    const objets = [], met = (geo, c, s) => objets.push(peindre(geo, c, lum, s)), l = W + 2 * .5, a = l / 2, eg = 3.75, fa = eg + a * .98, fin = plage.z0;
    // pignon blanc, avec l'arche de l'entrée
    const crepi = texture(toile(1024, 1024, (x, w, h) => { x.fillStyle = "#fbf8f1"; x.fillRect(0, 0, w, h); nuages(x, w, h, 60, 60, 170, .022); bruit(x, w, h, 14); }), true), f = new T.Shape(); f.moveTo(-a, -.2); f.lineTo(-A.l / 2, -.2); f.lineTo(-A.l / 2, A.h - A.l / 2); f.absarc(0, A.h - A.l / 2, A.l / 2, PI, 0, true); f.lineTo(A.l / 2, -.2); f.lineTo(a, -.2); f.lineTo(a, eg); f.lineTo(0, fa); f.lineTo(-a, eg); f.closePath();
    const pi = new T.Mesh(plaque([f], l, fa, V(0, 0, 0), X, Yv, Z, 3), new T.MeshBasicMaterial({map: crepi, color: 0xf6f3ec})); g.add(pi); z.murs.push(pi);
    const gr = ["#a7a39a", "#b9b3a6", "#98948c", "#c2baa9", "#8f8d88"], pierre = (l2, h, p, x, y, zz, rz = 0) => met(place(boite(l2, h, p, .035), x, y, zz, 0, 0, rz), gr[alea() * 5 | 0], .06);
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) pierre(i % 2 ? .5 : .34, .3, .1, s * (a - (i % 2 ? .25 : .17)), .02 + i * .315, .03);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) pierre(i % 2 ? .42 : .28, .285, .12, s * (A.l / 2 + (i % 2 ? .21 : .14)), .02 + i * .3, .04); for (let i = 0; i <= 10; i++) { const t = PI - i / 10 * PI, r = A.l / 2 + .16; pierre(.32, .29, i === 5 ? .2 : .13, Math.cos(t) * r, A.h - A.l / 2 + Math.sin(t) * r, .04, t); }
    for (const s of [-1, 1]) { const x = s * 2.95, y = 1.75; met(boite(1.06, 1.36, .03).translate(x, y, .012), "#3f5a70"); met(boite(.5, 1.1, .02).translate(x - .24, y, .024), "#8fb7cf"); met(boite(.5, 1.1, .02).translate(x + .24, y, .024), "#a5c8dc"); for (const q of [0, -.5, .5]) met(boite(.05, 1.3, .05).translate(x + q, y, .035), "#ffffff"); for (const q of [0, -.62, .62]) met(boite(1.05, .05, .05).translate(x, y + q, .035), "#ffffff"); pierre(1.5, .2, .12, x, y + .8, .04); pierre(1.4, .12, .2, x, y - .75, .07);
      for (const q of [-1, 1]) { met(boite(.52, 1.36, .05).translate(x + q * .82, y, .035), "#3f86b8"); for (const k of [-.45, .45]) met(boite(.5, .09, .03).translate(x + q * .82, y + k, .07), "#3578a8"); }
      met(boite(1, .2, .24, .03).translate(x, y - .9, .2), "#c0683f"); for (let i = 0; i < 22; i++) met(place(new T.IcosahedronGeometry(entre(.05, .085), 1), x + entre(-.46, .46), y - .76 + alea() * .12, .2 + entre(-.08, .12)), ["#ff7f59", "#f9b0b8", "#ffffff", "#6ba75c", "#4f8a4d"][alea() * 5 | 0]); }
    { const y = 5.35; met(new T.CircleGeometry(.42, 40).translate(0, y, .02), "#8fb7cf"); met(new T.TorusGeometry(.47, .085, 12, 40).translate(0, y, .03), "#a7a39a"); met(boite(.045, .84, .04).translate(0, y, .035), "#ffffff"); met(boite(.84, .045, .04).translate(0, y, .035), "#ffffff"); }
    // toit d'ardoise et cheminées de pignon
    const ard = texture(toile(512, 512, (x, w, h) => { for (let j = 0; j < 16; j++) for (let i = -1; i < 12; i++) { x.fillStyle = `hsl(${entre(208, 218)},${entre(10, 18)}%,${entre(27, 38)}%)`; x.fillRect((i + (j % 2) / 2) * w / 11, j * h / 16, w / 11 - 1, h / 16 - 1); x.fillStyle = "rgba(10,15,25,.5)"; x.fillRect((i + (j % 2) / 2) * w / 11, (j + 1) * h / 16 - 3, w / 11, 3); } bruit(x, w, h, 14); }), true); ard.repeat.set(1, 1);
    for (const s of [-1, 1]) { const lp = Math.hypot(a + .25, (a + .25) * .98), t = new T.PlaneGeometry(-fin + .6, lp), u = t.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (-fin) / 1.8, u.getY(i) * lp / 1.8); const m = new T.Mesh(t, new T.MeshBasicMaterial({map: ard, color: s < 0 ? 0xffffff : 0xb9c0cc, side: T.DoubleSide})); m.rotation.order = "YXZ"; m.rotation.y = s * PI / 2; m.rotation.x = -PI / 2 + Math.atan(.98); m.position.set(s * (a + .25) / 2, fa + .06 - (a + .25) * .98 / 2, (.35 + fin) / 2 + .15); g.add(m); met(place(boite(lp, .16, .07), s * (a + .25) / 2, fa + .02 - (a + .25) * .98 / 2, .34, 0, 0, -s * Math.atan(.98)), "#ffffff"); }
    met(boite(1.25, 1.5, .75).translate(0, fa + .25, -.55), "#b9b3a6", .1); met(boite(1.4, .14, .9).translate(0, fa + 1.03, -.55), "#98948c"); for (const s of [-1, 1]) met(cyl(.11, .13, .32, 18).translate(s * .3, fa + 1.24, -.55), "#c0683f");
    // allée, murets, hortensias
    const dal = []; for (let i = 0; i < 16; i++) { const zz = .5 + i * .86; met(place(boite(entre(1.05, 1.25), entre(.66, .76), .1, .14), entre(-.05, .05), -.115, zz, 0, -PI / 2, entre(-.12, .12)), ["#cfc8b9", "#bdb6a7", "#d8d1c2", "#c5bcab"][alea() * 4 | 0], .05); }
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) pierre(entre(.4, .62), .25, entre(.34, .42), s * 5.6 + entre(-.04, .04), .0 + j * .25, 13.6 - i * .56 - (j % 2) * .26 + 0, 0);
    const hort = (x, zz, s, c) => { for (let i = 0; i < 26; i++) { const t = alea() * 2 * PI, k = alea(), r = Math.sqrt(k) * .62 * s; met(place(new T.IcosahedronGeometry(entre(.17, .27) * s, 1), x + Math.cos(t) * r, -.1 + (.25 + (1 - k) * .5) * s, zz + Math.sin(t) * r), i % 2 ? "#4c7f3f" : "#5f9549", .25); } for (let i = 0; i < 17; i++) { const t = i * 2.4, k = (i + .5) / 17, r = Math.sqrt(k) * .72 * s, y = (.55 + (1 - k) * .52) * s, h = new T.IcosahedronGeometry(.165 * s, 3), P = h.attributes.position; for (let q = 0; q < P.count; q++) { const n = 1 + .12 * Math.sin(P.getX(q) * 95 / s) * Math.sin(P.getY(q) * 95 / s) * Math.sin(P.getZ(q) * 95 / s); P.setXYZ(q, P.getX(q) * n, P.getY(q) * n * .85, P.getZ(q) * n); } met(place(h, x + Math.cos(t) * r, y - .1, zz + Math.sin(t) * r), c[i % c.length], .22); } };
    const BL = ["#7fa6e8", "#93b8f0", "#a893e0"], RO = ["#f29ab8", "#f7b6c8", "#d98ad0"]; hort(-1.95, .85, .95, BL); hort(1.95, .85, .95, RO); hort(-4.15, 1, 1.15, RO); hort(4.2, 1, 1.1, BL); hort(-4.4, 5.4, 1.05, BL); hort(4.5, 8.6, 1.1, RO);
    for (const [x, zz, s] of [[-10.5, -3, 2], [10.8, -2, 2.2], [-9.5, 4, 1.3], [13, 5, 1.6], [-14, -9, 2.6], [15, -10, 2.5]]) { met(cyl(.12 * s, .17 * s, 1.5 * s, 12).translate(x, .6 * s, zz), "#7a5f48"); for (let i = 0; i < 16; i++) { const t = i * 2.4, k = i / 16; met(place(new T.IcosahedronGeometry(entre(.55, .8) * s, 2), x + Math.cos(t) * .75 * s * Math.sqrt(k), (1.75 + (1 - k) * 1.1) * s, zz + Math.sin(t) * .75 * s * Math.sqrt(k)), i % 2 ? "#679a4c" : "#78ab58"); } }
    // pancarte de bienvenue
    { const pg = new T.Group(); pg.position.set(-3.05, 0, 4.5); pg.rotation.y = .4; g.add(pg); pg.updateMatrixWorld(true); const q = (geo, c) => met(geo.applyMatrix4(pg.matrixWorld), c, .04); for (const s of [-1, 1]) q(cyl(.05, .055, 1.75, 14).translate(s * .92, .7, -.03), "#a9835c"); q(boite(2.3, 1.15, .07, .06).translate(0, 1.15, 0), "#fffaf0"); q(boite(2.42, 1.27, .05, .08).translate(0, 1.15, -.025), "#ff7f59");
      const t = plat(2.2, 1.05, (x, w, h, px) => { x.fillStyle = NUIT; x.textAlign = "center"; ajuster(x, "La maison", 800, px * .42, w - 30); x.fillText("La maison", w / 2, px * .4); x.fillText("de la tribu", w / 2, px * .74); x.font = `600 ${px * .125}px ${TEXTE}`; x.fillText("Suis les empreintes, c'est ouvert.", w / 2, px * .965, w - 30); }); t.position.set(0, 1.15, .05); pg.add(t); }
    // boîte aux lettres
    for (const o of z.choses) if (o.type === "animal") poserAnimal(o, g); else if (o.type === "lettre") { const bg = new T.Group(); bg.position.set(o.x, 0, o.z); bg.rotation.y = o.ry; g.add(bg); bg.updateMatrixWorld(true); const q = (geo, c) => met(geo.applyMatrix4(bg.matrixWorld), c); q(cyl(.04, .045, 1.1, 14).translate(0, .42, 0), "#a9835c"); const c = new T.Shape(); c.moveTo(-.19, 0); c.lineTo(-.19, .2); c.absarc(0, .2, .19, PI, 0, true); c.lineTo(.19, 0); c.closePath(); q(new T.ExtrudeGeometry(c, {depth: .5, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 18}).translate(0, .95, -.25), "#f2c230"); q(boite(.24, .025, .02).translate(0, 1.2, .266), NUIT); q(boite(.02, .22, .05).translate(.215, 1.25, -.05), CORAIL); q(boite(.02, .09, .14).translate(.215, 1.32, 0), CORAIL);
      const m = new T.Mesh(new T.BoxGeometry(.6, .7, .7), new T.MeshBasicMaterial({visible: false})); m.position.set(0, 1.15, 0); m.userData.o = o; bg.add(m); cliquables.push(m); o.centre = V(o.x, 1.2, o.z); }
    const om = new T.Mesh(fusion(objets), matObjets); om.matrixAutoUpdate = false; g.add(om); z.murs.push(om);
    { // brins d'herbe le long de l'allée
      const n = mobile ? 2500 : 7000, b = new T.PlaneGeometry(.022, .15, 1, 2).translate(0, .075, 0), Q = b.attributes.position, c = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i++) { const k = Q.getY(i) / .15; Q.setX(i, Q.getX(i) * (1 - k * .85)); c.set([.10 + .22 * k, .20 + .28 * k, .05 + .09 * k], i * 3); } b.setAttribute("color", new T.BufferAttribute(c, 3)); const m = new T.InstancedMesh(b, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}), n), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(); for (let i = 0; i < n; i++) { let x; do x = entre(-5.3, 5.3); while (Math.abs(x) < .72 + entre(-.1, .12)); E.set(entre(-.35, .35), alea() * 6.3, entre(-.35, .35)); M.compose(V(x, -.14, entre(.3, 13)), q.setFromEuler(E), V(1, entre(.55, 1.35), 1)); m.setMatrixAt(i, M); } m.frustumCulled = false; g.add(m); }
  }

  // ---------- Plage ----------
  function bordDeMer(z) {
    const g = new T.Group(); z.groupe = g; scene.add(g); z.sols = []; z.murs = []; const Z0 = z.z0, S = V(.045, .2, -1).normalize(), H = (x, zz) => solPlage(x, Z0 - zz); z.hauteur = H;
    const lum = (x, y, zz, n) => { const d = Math.max(0, n.dot(S)); return [.36 + d * 1.5 + Math.max(0, n.y) * .16, .27 + d * .72 + Math.max(0, n.y) * .13, .30 + d * .32 + Math.max(0, n.y) * .16]; }; z.lum = lum; const objets = [], met = (geo, c, s) => objets.push(peindre(geo, c, lum, s));
    const grain = texture(toile(512, 512, (x, w, h) => { x.fillStyle = gris(228); x.fillRect(0, 0, w, h); nuages(x, w, h, 70, 14, 60, .07); bruit(x, w, h, 34); }), true);
    const s = new T.PlaneGeometry(90, 46, 150, 90), P = s.attributes.position, U = s.attributes.uv, c = new Float32Array(P.count * 3), base = lin("#e8c79c"); for (let i = 0; i < P.count; i++) { const x = P.getX(i), d = 23 - P.getY(i); P.setXYZ(i, x, solPlage(x, d) - .015, Z0 - d + .2); U.setXY(i, x / 1.6, d / 1.6); } s.computeVertexNormals(); const N = s.attributes.normal; for (let i = 0; i < P.count; i++) { VN.set(N.getX(i), N.getY(i), N.getZ(i)); if (VN.y < 0) VN.negate(); const e = lum(0, 0, 0, VN), d = Z0 - P.getZ(i), m = 1 - .5 * doux(16.5, 19, d), k = .92 + .08 * Math.sin(P.getX(i) * 2.1 + d * 3); c.set([base[0] * e[0] * m * k, base[1] * e[1] * m * k, base[2] * e[2] * m * k * 1.05], i * 3); }
    s.setAttribute("color", new T.BufferAttribute(c, 3)); const sable = new T.Mesh(s, new T.MeshBasicMaterial({map: grain, vertexColors: true, side: T.DoubleSide})); g.add(sable); z.murs.push(sable);
    // la mer : reflets du soleil et écume qui va et vient
    const mer = new T.Mesh(new T.PlaneGeometry(900, 400, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({transparent: true, uniforms: {uT: {value: 0}, uBord: {value: Z0 - 19.2}}, vertexShader: "varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }", fragmentShader: `
      varying vec3 vP; uniform float uT,uBord; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float b(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float d=uBord-vP.z; vec2 p=vP.xz; vec3 V=normalize(cameraPosition-vP); float loin=length(cameraPosition-vP), at=1./(1.+loin*.03);
        float a=b(p*vec2(.8,2.2)+vec2(uT*.25,uT*.7)), c=b(p*vec2(2.3,6.)+vec2(-uT*.4,uT*1.1)), e=b(p*vec2(.18,.6)+vec2(uT*.08,uT*.3)); vec3 n=normalize(vec3((a-.5)*.35*at+(c-.5)*.22*at,1.,(a-.5)*.5*at+(c-.5)*.5*at+(e-.5)*.12));
        float f=.04+.96*pow(1.-max(dot(n,V),0.),5.); vec3 R=reflect(-V,n); float y=max(R.y,0.); vec3 ci=mix(vec3(1.02,.44,.17),vec3(.45,.20,.24),smoothstep(0.,.35,y)); ci=mix(ci,vec3(.11,.11,.2),smoothstep(.3,.9,y));
        float m=max(dot(R,normalize(vec3(.045,.075,-1.))),0.); vec3 col=mix(vec3(.05,.10,.15),ci,clamp(f*1.2+.12,0.,1.))+vec3(3.4,1.6,.5)*pow(m,240.)*1.6+vec3(1.,.45,.15)*pow(m,18.)*.3;
        float bd=sin(p.x*.35+uT*.2)*.35+sin(p.x*.9-uT*.15)*.16, v=sin(uT*.55)*.7+bd, bord=d-v-.6; float ec=smoothstep(0.,.10,bord)*(1.-smoothstep(.1,.75+.4*a,bord))*(.55+.6*c); float v2=fract(uT*.045+.3)*9., ec2=smoothstep(.0,.25,abs(bord-9.5+v2)+(c-.4)*.7); ec=max(ec,(1.-ec2)*.55*smoothstep(1.,3.,bord));
        col=mix(col,vec3(1.,.80,.66),clamp(ec,0.,1.)*.85); float al=smoothstep(-.02,.06,bord)*mix(.55,1.,smoothstep(0.,3.,bord)); gl_FragColor=vec4(col,al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})); mer.position.set(0, -.76, Z0 - 17.6 - 200); mer.renderOrder = -1; g.add(mer); anims.push({z, f: t => { mer.material.uniforms.uT.value = t; }});
    // rochers, îlot et phare à l'horizon
    const roc = (x, y, zz, r, k) => { const i = new T.IcosahedronGeometry(r, 3), q = i.attributes.position; for (let j = 0; j < q.count; j++) { const n = 1 + .22 * Math.sin(q.getX(j) * 3.1 / r + x) * Math.sin(q.getY(j) * 4.3 / r + zz) + .1 * Math.sin(q.getZ(j) * 9 / r); q.setXYZ(j, q.getX(j) * n * k, q.getY(j) * n * .55, q.getZ(j) * n); } i.computeVertexNormals(); met(i.translate(x, y, zz), "#4b4344", .15); };
    for (const [x, d, r] of [[-9, 20, 1.3], [-11.2, 21.5, 1.9], [-7.4, 21.8, .7], [10.5, 21, 1.5], [12.6, 23, 2.2], [8.6, 23.5, .8]]) roc(x, -.7, Z0 - d, r, 1.5); roc(-62, -1.2, Z0 - 190, 9, 3.2); roc(-88, -1.2, Z0 - 210, 7, 3.6); roc(58, -1.4, Z0 - 230, 6, 4.5);
    met(cyl(1.15, 1.8, 15, 24).translate(-62, 11, Z0 - 190), "#efe6da"); met(cyl(1.35, 1.35, 1.6, 24).translate(-62, 19.2, Z0 - 190), "#3b3436"); met(new T.ConeGeometry(1.6, 1.5, 24).translate(-62, 20.7, Z0 - 190), "#a83f2c"); const feu = new T.Sprite(new T.SpriteMaterial({map: halo, color: new T.Color(3, 2.2, 1.2), blending: T.AdditiveBlending, transparent: true, depthWrite: false})); feu.position.set(-62, 19.2, Z0 - 188); g.add(feu); anims.push({z, f: t => feu.scale.setScalar(2 + 9 * Math.pow(Math.max(0, Math.sin(t * 1.1)), 14))});
    // oyats sur les dunes
    { const n = mobile ? 900 : 2600, b = new T.PlaneGeometry(.018, .8, 1, 5).translate(0, .4, 0), Q = b.attributes.position, co = new Float32Array(Q.count * 3); for (let i = 0; i < Q.count; i++) { const k = Q.getY(i) / .8; Q.setXYZ(i, Q.getX(i) * (1 - k * .9), Q.getY(i) * (1 - .15 * k), k * k * .34); co.set([.15 + .55 * k, .11 + .26 * k, .08 + .08 * k], i * 3); } b.setAttribute("color", new T.BufferAttribute(co, 3)); const m = new T.InstancedMesh(b, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}), n), M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler(); for (let i = 0; i < n; i++) { const k = i / 26 | 0, c = Math.sin(k * 127.1) * .5 + .5, f = Math.sin(k * 311.7) * .5 + .5, sg = k % 2 ? 1 : -1, x = sg * (7 + c * 11) + entre(-.35, .35), d = 1.5 + f * 13 + entre(-.35, .35); E.set(entre(-.25, .25), alea() * 6.3, entre(-.25, .25)); M.compose(V(x, solPlage(x, d) - .05, Z0 - d), q.setFromEuler(E), V(1, entre(.6, 1.25), 1)); m.setMatrixAt(i, M); } m.frustumCulled = false; g.add(m); }
    const ombre = (x, zz, l, L) => { const q = new T.Mesh(quad, new T.MeshBasicMaterial({map: ombreT, transparent: true, depthWrite: false, opacity: .5})); q.rotation.x = -PI / 2; q.scale.set(l, L, 1); q.position.set(x, H(x, zz + L / 2) + .03, zz + L / 2 - .1); g.add(q); }, ombreT = texture(toile(64, 128, (x, w, h) => { const d = x.createLinearGradient(0, h, 0, 0); x.clearRect(0, 0, w, h); for (let i = 0; i < w; i++) { const k = Math.sin((i + .5) / w * PI); d; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(60,25,30,${k})`); gr.addColorStop(1, "rgba(60,25,30,0)"); x.fillStyle = gr; x.fillRect(i, 0, 1, h); } }));
    for (const o of z.choses) {
      const G = H(o.x, o.z);
      if (o.type === "photo") { o.y += G; const q = new T.Group(); q.position.set(o.x, G, o.z); q.rotation.y = o.ry; q.updateMatrixWorld(true); for (const s of [-1, 1]) met(cyl(.055, .07, 3, 12).rotateZ(s * .03).translate(s * (o.l / 2 - .1), 1.25, -.06).applyMatrix4(q.matrixWorld), "#a98a6a", .12); met(cyl(.045, .045, o.l + .5, 12).rotateZ(PI / 2).translate(0, .72, -.05).applyMatrix4(q.matrixWorld), "#9a7b5c", .12); objets.push(...accrocher(o, g, (x, y, zz, n) => [.95, .8, .74])); ombre(o.x, o.z, 3.2, 3.4); }
      if (o.type === "reseaux") { o.y += G; const q = new T.Group(); q.position.set(o.x, G, o.z); q.rotation.y = o.ry; g.add(q); q.updateMatrixWorld(true); met(cyl(.06, .075, 3, 14).translate(0, 1.4, 0).applyMatrix4(q.matrixWorld), "#a98a6a", .1); ombre(o.x, o.z, .5, 4);
        (o.liens || []).forEach((r, i) => { const t = plat(1.75, .42, (x, w, h) => { const s = i % 2 ? -1 : 1; x.fillStyle = r.couleur; x.beginPath(); const a = h * .42; if (s > 0) { x.moveTo(10, 6); x.lineTo(w - a, 6); x.lineTo(w - 4, h / 2); x.lineTo(w - a, h - 6); x.lineTo(10, h - 6); } else { x.moveTo(w - 10, 6); x.lineTo(a, 6); x.lineTo(4, h / 2); x.lineTo(a, h - 6); x.lineTo(w - 10, h - 6); } x.closePath(); x.lineJoin = "round"; x.lineWidth = 8; x.strokeStyle = r.couleur; x.stroke(); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 ${h * .56}px ${TITRE}`; x.fillText(r.nom, w / 2 - s * a * .3, h * .55); }); t.material.side = T.DoubleSide; t.position.set((i % 2 ? -1 : 1) * .22, 2.45 - i * .47, .09); t.rotation.z = (i % 2 ? 1 : -1) * .035; t.userData.o = o; q.add(t); cliquables.push(t); }); o.centre = V(o.x, G + 1.75, o.z); }
    }
    // la tribu regarde le soleil se coucher
    z.assis = [["mya", -.72, .12], ["bonny", .02, -.05], ["vicky", .78, -.16]].map(([qui, x, t]) => { const zz = Z0 - 15.2 + (qui === "bonny" ? .1 : 0), o = {qui, type: "decor", x, z: zz, sol: H(x, zz) - .01, tourne: t}; poserAnimal(o, g, true); ombre(x, zz + .2, qui === "bonny" ? .3 : .6, qui === "bonny" ? 1.6 : 3); return o; });
    const om = new T.Mesh(fusion(objets), matObjets); om.matrixAutoUpdate = false; g.add(om); z.murs.push(om);
  }

  // les flèches du poteau ont besoin des réseaux avant d'être dessinées
  for (const z of zones) if (z.id === "jardin") exterieur(z); else if (z.id === "plage") bordDeMer(z); else interieur(z);

  // ---------- Les empreintes à suivre ----------
  function empreintes(courbe, L) {
    const n = Math.floor(L / .42), t = texture(toile(128, 128, x => patte(x, "#fff", 64, 60, 54))), m = new T.InstancedMesh(new T.PlaneGeometry(.17, .17).rotateX(-PI / 2), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, opacity: .8}), n), M = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), d = V(0, 0, 0), c = new T.Color();
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; courbe.getPointAt(u, p); courbe.getTangentAt(u, d); const a = Math.atan2(-d.x, -d.z), s = i % 2 ? .11 : -.11; p.x += Math.cos(a) * s; p.z -= Math.sin(a) * s; const pl = p.z < plage.z0 - .1; p.y = pl ? solPlage(p.x, plage.z0 - p.z) + .012 : p.z > .1 ? .012 - .06 : .016; q.setFromAxisAngle(Yv, a); m.setMatrixAt(i, M.compose(p, q, V(1, 1, 1))); const z = zones.find(z => p.z <= z.z0 + .3 && p.z > z.z1 - .3); m.setColorAt(i, pl ? c.set("#8a5a44") : p.z > .1 ? c.set("#8d8473") : z && z.id === "videos" ? c.set("#ff7f59") : c.set(z ? z.couleur : "#ffffff").multiplyScalar(.78)); }
    m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return m;
  }

  return {scene, cliquables, anims, vivants, reflet, attente, ciel, pelouse, empreintes};
}
