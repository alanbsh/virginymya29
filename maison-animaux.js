// Mya, Vicky et Bonny en 3D. Rien n'est téléchargé : les formes sont sculptées ici, au chargement,
// en fondant des volumes simples entre eux, puis couvertes de fourrure. 1 unité = 1 mètre, l'animal regarde vers +Z.
function sculpterTribu(T, mobile) {
  const {hypot, min, max, abs, sin, cos, sqrt} = Math, borne = (x, a = 0, b = 1) => min(b, max(a, x)), doux = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const ondes = (x, y, z) => (sin(x * 71 + y * 37) + sin(y * 83 - z * 47 + 2) + sin(z * 67 + x * 59 + 4) + sin((x + y - z) * 131)) / 4;

  // ---------- Sculpture ----------
  // boule étirée : centre, rayons, fondu, inclinaison autour de Z ; os : deux points, deux rayons, fondu, aplatissement en Z
  const boule = (x, y, z, rx, ry, rz, k = .05, rot = 0, tag = "") => ({b: 1, x, y, z, rx, ry, rz, k, c: cos(rot), s: sin(rot), tag});
  const os = (x, y, z, X, Y, Z, r, R, k = .04, tag = "", plat = 1) => ({x, y, z, X: X - x, Y: Y - y, Z: (Z - z) * plat, r, R, k, tag, plat});
  const deux = (f, ...a) => { const g = f(...a), d = {...g, x: -g.x}; if (g.b) d.s = -g.s; else d.X = -g.X; return [g, d]; };
  function distance(p, x, y, z) {
    if (p.b) { let a = x - p.x, b = y - p.y; const c = z - p.z, u = a * p.c + b * p.s; b = b * p.c - a * p.s; a = u; const k0 = hypot(a / p.rx, b / p.ry, c / p.rz), k1 = hypot(a / (p.rx * p.rx), b / (p.ry * p.ry), c / (p.rz * p.rz)); return k1 ? k0 * (k0 - 1) / k1 : -p.rx; }
    const a = x - p.x, b = y - p.y, c = (z - p.z) * p.plat, h = borne((a * p.X + b * p.Y + c * p.Z) / (p.X * p.X + p.Y * p.Y + p.Z * p.Z)); return (hypot(a - p.X * h, b - p.Y * h, c - p.Z * h) - p.r - (p.R - p.r) * h) / p.plat;
  }
  const champ = (l, x, y, z) => { let d = 1e9; for (const p of l) { const e = distance(p, x, y, z), h = borne(.5 + .5 * (d - e) / p.k); d = d + (e - d) * h - p.k * h * (1 - h); } return d; };
  const plusProche = (l, x, y, z) => { let m = 1e9, t = ""; for (const p of l) { const e = distance(p, x, y, z); if (e < m) { m = e; t = p.tag; } } return t; };

  // du champ de distance à la maille (« surface nets »), puis couleur et longueur de poil en chaque point
  function mailler(l, pas, pelage) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of l) { const R = p.b ? max(p.rx, p.ry, p.rz) : max(p.r, p.R), ex = p.b ? [[p.x, p.y, p.z]] : [[p.x, p.y, p.z], [p.x + p.X, p.y + p.Y, p.z + p.Z / p.plat]]; for (const e of ex) for (let i = 0; i < 3; i++) { a[i] = min(a[i], e[i] - R - pas * 2); b[i] = max(b[i], e[i] + R + pas * 2); } }
    const n = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / pas) + 1), [X, Y, Z] = n, F = new Float32Array(X * Y * Z), id = new Int32Array(X * Y * Z).fill(-1), pos = [], ix = [];
    for (let k = 0, q = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) F[q++] = champ(l, a[0] + i * pas, a[1] + j * pas, a[2] + k * pas);
    const dx = 1, dy = X, dz = X * Y, coins = [0, dx, dy, dx + dy, dz, dx + dz, dy + dz, dx + dy + dz], aretes = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
      const q = i + j * dy + k * dz; let m = 0; for (let c = 0; c < 8; c++) if (F[q + coins[c]] < 0) m |= 1 << c; if (!m || m === 255) continue;
      let s = 0, x = 0, y = 0, z = 0; for (const [u, v] of aretes) if ((m >> u & 1) !== (m >> v & 1)) { const f = F[q + coins[u]], t = f / (f - F[q + coins[v]]); x += (u & 1) + t * ((v & 1) - (u & 1)); y += (u >> 1 & 1) + t * ((v >> 1 & 1) - (u >> 1 & 1)); z += (u >> 2) + t * ((v >> 2) - (u >> 2)); s++; }
      id[q] = pos.length / 3; pos.push(a[0] + (i + x / s) * pas, a[1] + (j + y / s) * pas, a[2] + (k + z / s) * pas);
    }
    for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const q = i + j * dy + k * dz, d = F[q] < 0; for (const [e, u, v] of [[dx, dy, dz], [dy, dz, dx], [dz, dx, dy]]) if (d !== F[q + e] < 0) { const A = id[q], B = id[q - u], C = id[q - u - v], D = id[q - v]; d ? ix.push(A, B, C, A, C, D) : ix.push(A, C, B, A, D, C); } }
    const N = pos.length / 3, no = new Float32Array(N * 3), co = new Float32Array(N * 3), po = new Float32Array(N), e = pas * .5, gris = new T.Color();
    for (let i = 0; i < N; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let u = champ(l, x + e, y, z) - champ(l, x - e, y, z), v = champ(l, x, y + e, z) - champ(l, x, y - e, z), w = champ(l, x, y, z + e) - champ(l, x, y, z - e); const g = hypot(u, v, w) || 1;
      no.set([u / g, v / g, w / g], i * 3); const [c, lg] = pelage(x, y, z, plusProche(l, x, y, z)); gris.set(c); co.set([gris.r, gris.g, gris.b], i * 3); po[i] = lg;
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(no, 3)); g.setAttribute("color", new T.BufferAttribute(co, 3)); g.setAttribute("poil", new T.BufferAttribute(po, 1)); g.setIndex(ix); return g;
  }

  // ---------- Fourrure : la maille est redessinée en couches de plus en plus larges, percées pour ne garder que des mèches ----------
  const COUCHES = mobile ? 14 : 24, lumiere = {uSoleil: {value: new T.Vector3(.45, .7, .55).normalize()}, uCle: {value: new T.Color(.98, .93, .84)}, uCiel: {value: new T.Color(.7, .71, .73)}, uSol: {value: new T.Color(.4, .34, .3)}};
  function fourrure(geo, finesse) {
    const g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.instanceCount = COUCHES; geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere.clone(); g.boundingSphere.radius += .08;
    const m = new T.ShaderMaterial({uniforms: {...lumiere, uFin: {value: finesse}, uN: {value: COUCHES}}, alphaToCoverage: true, vertexShader: `
      attribute float poil; uniform float uN; attribute vec3 color; uniform vec3 uSoleil; varying vec3 vB, vC, vN, vV; varying float vH, vL;
      void main(){ float couche=float(gl_InstanceID)/(uN-1.); vB=position; vC=color; vH=couche; vL=poil; vec3 n=normalize(normal);
        vec3 d=normalize(n+vec3(0.,-.55,.0)*couche*(1.-abs(n.y)*.6)+.22*vec3(sin(position.y*60.+position.z*40.),0.,sin(position.x*70.)));
        vec4 w=modelMatrix*vec4(position+d*poil*couche,1.); vN=normalize(mat3(modelMatrix)*mix(n,d,.4)); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `
      uniform vec3 uSoleil,uCle,uCiel,uSol; uniform float uFin; varying vec3 vB,vC,vN,vV; varying float vH,vL;
      float al(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
      void main(){ float a=1.; vec3 q=mat3(.80,.48,-.36,-.60,.64,-.48,0.,.60,.80)*vB*uFin, c=floor(q); float r=al(c);
        if(vH>0.){ if(vL<.0015) discard; vec3 o=fract(q)-.5-.35*(vec3(al(c+7.),al(c+13.),al(c+29.))-.5); float R=.62*(1.-vH*vH*.85); a=smoothstep(R,R-.16,length(o)); a*=step(vH*.96,.25+.75*r); if(a<.12) discard; }
        vec3 n=normalize(vN); float d=dot(n,uSoleil), l=clamp(d*.6+.4,0.,1.); l*=l*1.25; float cr=pow(1.-clamp(dot(n,vV),0.,1.),3.);
        float clair=dot(vC,vec3(.33)); vec3 t=vC*(.93+.12*r); float ombre=mix(mix(.55,.8,clair),1.04,vL<.004?.9:smoothstep(0.,1.,vH));
        vec3 col=t*(uCle*l+mix(uSol,uCiel,n.y*.5+.5))*ombre+uCle*cr*vH*(.10+.25*max(0.,d))*(.25+vC);
        gl_FragColor=vec4(col,a); #include <tonemapping_fragment>
        #include <colorspace_fragment> }`.replace("a); #include", "a);\n#include")});
    const e = new T.Mesh(g, m); e.userData.poils = true; return e;
  }

  // ---------- Yeux et truffe ----------
  const brillant = c => new T.MeshPhysicalMaterial({color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .05});
  const eclat = new T.MeshBasicMaterial({color: 0xffffff, toneMapped: false});
  function oeil(g, x, y, z, r, iris, pupille, tourne = .22) {
    const o = new T.Group(); o.position.set(x, y, z); o.rotation.set(-.05, x > 0 ? tourne : -tourne, 0); g.add(o);
    const s = new T.SphereGeometry(r, 32, 24), P = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / r / 2 + .5, P.getY(i) / r / 2 + .5);
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x2 = cv.getContext("2d"), R = 112; x2.fillStyle = "#120d0c"; x2.fillRect(0, 0, 256, 256);
    const gr = x2.createRadialGradient(128, 128, R * pupille, 128, 128, R); gr.addColorStop(0, iris); gr.addColorStop(.6, iris); gr.addColorStop(1, "#1c1512"); x2.fillStyle = gr; x2.beginPath(); x2.arc(128, 128, R, 0, 7); x2.fill();
    x2.globalAlpha = .18; for (let i = 0; i < 70; i++) { const a = i / 70 * 2 * Math.PI; x2.strokeStyle = i % 2 ? "#fff" : "#000"; x2.lineWidth = 1.5; x2.beginPath(); x2.moveTo(128 + cos(a) * R * pupille, 128 + sin(a) * R * pupille); x2.lineTo(128 + cos(a) * R * .86, 128 + sin(a) * R * .86); x2.stroke(); } x2.globalAlpha = 1;
    x2.fillStyle = "#050405"; x2.beginPath(); x2.arc(128, 128, R * pupille, 0, 7); x2.fill();
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = brillant(0xffffff); m.map = tx; m.roughness = .1; o.add(new T.Mesh(s, m));
    const bord = new T.Mesh(new T.SphereGeometry(r * 1.16, 24, 18), new T.MeshStandardMaterial({color: 0x0b0808, roughness: .6})); bord.position.z = -r * .3; o.add(bord);
    const b = new T.Mesh(new T.CircleGeometry(r * .2, 14), eclat); b.position.set(r * .3 * (x > 0 ? -.4 : 1), r * .42, r * .915); b.rotation.set(-.42, .15, 0); o.add(b);
  }
  const truffe = (g, x, y, z, a, b, c, coul, trous) => { const m = new T.Mesh(new T.SphereGeometry(1, 28, 20), brillant(coul)); m.material.roughness = .42; m.scale.set(a, b, c); m.position.set(x, y, z); g.add(m); if (trous) for (const s of [-1, 1]) { const t = new T.Mesh(new T.SphereGeometry(a * .22, 12, 10), new T.MeshBasicMaterial({color: 0x050304})); t.position.set(x + s * a * .5, y - b * .12, z + c * .8); g.add(t); } };

  // ---------- Bergers australiens assis ----------
  const NOIR = "#17161a", BLANC = "#efece6", ROUX = "#b0693a", CREME = "#e2dace";
  const corpsChien = [boule(0, .25, -.13, .155, .2, .17, .06, 0, "dos"), os(0, .28, -.1, 0, .52, .02, .15, .125, .08, "dos"), boule(0, .43, .1, .115, .17, .09, .07, 0, "poitrail"), os(0, .5, .02, 0, .68, .06, .125, .1, .07, "cou"),
    ...deux(boule, .125, .15, -.07, .08, .15, .16, .05, 0, "cuisse"), ...deux(os, .082, .42, .1, .088, .06, .15, .056, .04, .035, "avant"), ...deux(boule, .09, .035, .178, .046, .036, .062, .025, 0, "patte"), ...deux(boule, .155, .035, .1, .045, .036, .085, .03, 0, "arriere"), boule(0, .09, -.31, .07, .06, .09, .06, 0, "queue")];
  const teteChien = [os(0, -.1, -.06, 0, .02, -.02, .105, .1, .06, "cou"), boule(0, .075, .005, .1, .097, .112, .05, 0, "crane"), ...deux(boule, .055, .025, .0, .066, .07, .08, .05, 0, "joue"), os(0, .04, .08, 0, .032, .18, .053, .037, .035, "museau"), os(0, .072, .08, 0, .054, .178, .032, .026, .03, "museau"), os(0, -.002, .07, 0, -.006, .155, .036, .022, .012, "menton"),
    ...deux(os, .058, .132, -.02, .102, .138, -.008, .03, .025, .03, "oreille", 1), ...deux(boule, .122, .08, .002, .021, .076, .046, .02, .3, "oreille")];
  function chien(nom) {
    const mya = nom === "mya", g = new T.Group(), tete = new T.Group(); tete.position.set(0, .665, .075); g.add(tete);
    const corps = mailler(corpsChien, mobile ? .017 : .0145, (x, y, z, t) => {
      const f = ondes(x, y, z) * .018; let c = NOIR, l = .04;
      if (t === "avant" || t === "patte") { l = t === "patte" ? .006 : .016; c = BLANC; if (y + f > (mya ? .36 : .3)) c = abs(x) + f > .085 ? NOIR : BLANC; else if (mya && x < 0 && y + f > .1) c = ROUX; else if (!mya && y + f > .23 && abs(x) > .09) c = ROUX; }
      else if (t === "arriere") { c = BLANC; l = .008; if (z < .08 + f) c = ROUX; }
      else if (t === "cuisse") { c = y + f < .09 && z > -.02 ? ROUX : NOIR; l = .034; }
      else if (t === "queue") l = .045;
      if (t === "poitrail" || t === "cou" || t === "dos") { const blanc = y > .5 + f - (z < 0 ? -.045 : .02) || (z > .045 + f * 1.4 && abs(x) < .105 + f); c = blanc ? BLANC : NOIR; l = blanc ? .055 : .042; if (y < .3 && blanc) l = .04; }
      return [c, l];
    });
    const face = mailler(teteChien, mobile ? .0098 : .0084, (x, y, z, t) => {
      const f = ondes(x * 1.7, y * 1.7, z * 1.7) * .009; let c = BLANC, l = .012;
      if (t === "museau" || t === "menton") { l = z > .13 ? .0032 : .006; if (z > .15 && y < .02) c = CREME; if (z > .075 && abs(y - .009 - abs(x) * .2) < .0034 && z > .098) { c = "#4d3c3a"; l = .001; } if (z > .19 && abs(x) < .003 && y < .045 && y > .0) { c = "#4d3c3a"; l = .001; } if (!mya) for (const [a, b, d] of [[-.02, .1, .1], [.018, .085, .14], [-.03, .06, .15], [.034, .05, .15], [.008, .095, .125], [-.012, .083, .155], [.03, .078, .12]]) if (hypot(x - a, y - b, z - d) < .0085) c = "#4a4548"; }
      if (t === "crane") l = z > .06 ? .008 : .02;
      if (t === "joue" || t === "cou") l = z > .05 ? .014 : .042;
      if (t === "oreille") { c = NOIR; l = y < .06 ? .034 : y > .115 ? .013 : .02; if (mya && z > .035 && abs(x) < .125) c = ROUX; }
      else if (t !== "museau" && t !== "menton") {
        const bord = mya ? (x < 0 ? .078 : .092) : .068; if (abs(x) > bord + f && y > (mya ? .0 : -.015) + f && z < (mya ? .06 : .075)) c = NOIR;
        if (!mya && x < 0) { if (hypot((x + .058) / .036, (y - .09) / .05) < 1 + f * 9 && z > .02) c = NOIR; if (hypot(x + .03, y - .124, (z - .085) * .6) < .0145) c = ROUX; if (hypot(x + .083, y - .045, (z - .05) * .6) < .024) c = ROUX; }
      }
      const pr = min(hypot(x - .046, y - .088, z - .102), hypot(x + .046, y - .088, z - .102)); if (pr < .03) l = min(l, .0035); return [c, l];
    });
    g.add(fourrure(corps, 190)); tete.add(fourrure(face, 260));
    if (mya) { oeil(tete, -.046, .088, .0935, .0205, "#9ccbe9", .36); oeil(tete, .046, .088, .0935, .0205, "#5b3820", .5); }
    else { oeil(tete, -.046, .088, .0935, .0205, "#b26a2e", .44); oeil(tete, .046, .088, .0935, .0205, "#b26a2e", .44); const lg = new T.Mesh(new T.SphereGeometry(1, 24, 16), brillant("#ee8f9b")); lg.material.roughness = .5; lg.scale.set(.0175, .0055, .032); lg.position.set(.003, -.008, .176); lg.rotation.x = .75; tete.add(lg); }
    truffe(tete, 0, .058, .212, .026, .0195, .019, 0x0d0c0e, true); g.userData = {tete, haut: .95}; return g;
  }

  // ---------- Bonny, chaton assis ----------
  function chaton() {
    const g = new T.Group(), tete = new T.Group(); tete.position.set(0, .2, .03); g.add(tete);
    const corps = mailler([boule(0, .075, -.045, .062, .072, .066, .03, 0, "dos"), os(0, .09, -.035, 0, .19, .015, .058, .044, .03, "dos"), boule(0, .15, .036, .036, .055, .03, .025, 0, "poitrail"), os(0, .17, .01, 0, .225, .025, .043, .04, .025, "cou"), ...deux(boule, .046, .05, -.02, .032, .05, .058, .02, 0, "cuisse"),
      ...deux(os, .027, .13, .038, .03, .02, .054, .021, .0155, .014, "avant"), ...deux(boule, .031, .0135, .064, .0185, .0135, .023, .01, 0, "patte"), ...deux(boule, .058, .013, .03, .017, .0125, .03, .012, 0, "arriere"), os(.01, .03, -.1, .085, .018, -.075, .017, .016, .012, "queue"), os(.085, .018, -.075, .108, .017, .0, .016, .015, .012, "queue"), os(.108, .017, .0, .078, .016, .055, .015, .011, .012, "queue")], mobile ? .0068 : .0058, (x, y, z, t) => {
      const f = ondes(x * 3, y * 3, z * 3) * .008; let c = "#141316", l = .012;
      if (t === "avant" || t === "patte" || t === "arriere") { c = "#f4f1ec"; l = .005; if (t === "avant" && x < 0 && y + f > .06 && y + f < .1) c = "#141316"; }
      if ((t === "poitrail" || t === "cou" || t === "dos") && z > .022 + f && abs(x) < .034 + f) { c = "#f4f1ec"; l = .015; } if (t === "queue") { l = .011; if (z > .045) c = "#f4f1ec"; } return [c, l];
    });
    const face = mailler([os(0, -.03, -.008, 0, .03, 0, .042, .044, .02, "cou"), boule(0, .054, .012, .06, .052, .053, .02, 0, "crane"), ...deux(boule, .03, .034, .024, .032, .028, .032, .02, 0, "joue"), ...deux(boule, .0115, .031, .056, .0165, .0135, .0165, .01, 0, "museau"), boule(0, .019, .052, .013, .009, .013, .01, 0, "museau"), os(0, .058, .05, 0, .044, .064, .013, .009, .014, "museau"), ...deux(os, .033, .088, .006, .047, .135, .0, .025, .0035, .012, "oreille", 1.9)], mobile ? .0052 : .0044, (x, y, z, t) => {
      const f = ondes(x * 4, y * 4, z * 4) * .004, X = abs(x); let c = "#141316", l = t === "crane" && z > .03 ? .005 : .011;
      if (t === "museau") l = .0028; if (t === "joue") l = z > .035 ? .006 : .015; if (t === "oreille") { l = .004; if (z > .012 && X > .03 && X < .052 && y > .095 && y < .122) c = "#d99a98"; }
      else { const masque = .036 + X * .28; if (y < masque + f && z > .0) c = "#f4f1ec"; if (z > .02 && y > .03 && x > -.0055 - max(0, .062 - y) * .25 + f * .4 && x < .0065 + max(0, .062 - y) * .25 + f * .4 && y < .1) c = "#f4f1ec"; }
      const pr = min(hypot(x - .025, y - .056, z - .058), hypot(x + .025, y - .056, z - .058)); if (pr < .019) l = min(l, .002); return [c, l];
    });
    g.add(fourrure(corps, 430)); tete.add(fourrure(face, 560)); oeil(tete, -.025, .056, .0525, .0138, "#9fae86", .62, .26); oeil(tete, .025, .056, .0525, .0138, "#9fae86", .62, .26); truffe(tete, 0, .0405, .0735, .0058, .0042, .004, 0xe79aa4);
    const poils = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = .034 - i * .003, a = (i - 2) * .16; poils.push(s * .014, y, .066, s * .038, y + .004 - a * .01, .066, s * .038, y + .004 - a * .01, .066, s * .066, y - .004 - a * .05, .052); }
    const mg = new T.BufferGeometry(); mg.setAttribute("position", new T.Float32BufferAttribute(poils, 3)); tete.add(new T.LineSegments(mg, new T.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: .7}))); g.scale.setScalar(1.25); g.userData = {tete, haut: .42}; return g;
  }

  const faits = {}; const faire = nom => faits[nom] || (faits[nom] = nom === "bonny" ? chaton() : nom === "mya" || nom === "vicky" ? chien(nom) : null);
  // une copie partage les mailles : gratuite en mémoire
  // de loin ou dans le reflet, moins de couches suffisent
  const centre = new T.Vector3(); function alleger(rendu, scene, cam) { const d = centre.setFromMatrixPosition(this.matrixWorld).distanceTo(cam.position), n = rendu.getRenderTarget() ? 6 : Math.round(max(6, min(COUCHES, COUCHES * 2.8 / max(.1, d)))); this.geometry.instanceCount = n; this.material.uniforms.uN.value = n; this.material.uniformsNeedUpdate = true; }
  function copie(nom) { const o = faire(nom); if (!o) return null; const c = o.clone(true); c.traverse(m => { if (m.userData.poils) m.onBeforeRender = alleger; }); c.userData = {haut: o.userData.haut, tete: c.children[o.children.indexOf(o.userData.tete)]}; return c; }
  return {copie, lumiere};
}
