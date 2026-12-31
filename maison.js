// La visite : marche à la molette, regard, fiches, plan, animaux. Le lieu est construit dans maison-3d.js.
(() => {
  const $ = s => document.querySelector(s), corps = document.body, racine = document.documentElement, toile = $("#visite"), voile = $("#voile"), panneau = $("#panneau"), plan = $("#plan"), indice = $("#indice"), barre = $("#barre"), grand = $("#grand");
  const calme = matchMedia("(prefers-reduced-motion:reduce)").matches, doigt = matchMedia("(pointer:coarse)").matches, mobile = doigt && Math.min(screen.width, screen.height) < 820;
  const borne = (x, a, b) => Math.min(b, Math.max(a, x)), doux = (a, b, x) => { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, attendre = ms => new Promise(r => setTimeout(r, ms));
  const ech = t => String(t).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]), dialogue = () => document.querySelector("dialog[open]");
  function secours(t) { $("#chargement").hidden = true; $("#secours-txt").textContent = t; $("#secours").hidden = false; barre.hidden = true; indice.hidden = true; }
  const jauge = k => $(".jauge i").style.transform = `scaleX(${k})`;

  // ---------- Le contenu vient du site lui-même : rien n'est recopié ici ----------
  async function lireSite() {
    const page = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return new DOMParser().parseFromString(await r.text(), "text/html"); }, txt = e => e ? e.textContent.replace(/\s+/g, " ").trim() : "";
    const couleur = e => { const m = /--c:\s*([^;]+)/.exec(e.getAttribute("style") || ""), v = m && /var\((--[\w-]+)\)/.exec(m[1]); return (v ? getComputedStyle(racine).getPropertyValue(v[1]) : m && m[1] || "").trim() || "#a5d4f5"; };
    const film = a => a && {id: a.dataset.video, href: a.getAttribute("href"), titre: txt(a.querySelector(".titre")), date: txt(a.querySelector(".date")), imgs: [a.querySelector("img").getAttribute("src"), `https://i.ytimg.com/vi/${a.dataset.video}/hqdefault.jpg`], paysage: !a.getAttribute("href").includes("/shorts/"), desc: ""};
    const accueil = await page("index.html"), xml = await fetch("videos.xml").then(r => r.ok ? r.text() : "").catch(() => "");
    let videos = [...new DOMParser().parseFromString(xml || "<a/>", "text/xml").getElementsByTagName("entry")].map(e => { const t = n => { const x = e.getElementsByTagName(n)[0]; return x ? x.textContent : ""; }, id = t("yt:videoId"); return {id, href: e.getElementsByTagName("link")[0].getAttribute("href"), titre: nettoyerTitre(t("title")), date: new Date(t("published")).toLocaleDateString("fr-FR", {day: "numeric", month: "long"}), desc: t("media:description").replace(/#[^\s#]+/g, "").trim(), imgs: [`https://i.ytimg.com/vi/${id}/oardefault.jpg`, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`], paysage: false}; });
    if (!videos.length) videos = [...accueil.querySelectorAll("#grille-videos .video")].map(film);
    const debut = film(accueil.querySelector(".debut .video")); if (debut) { debut.titre = txt(accueil.querySelector(".debut h2")); debut.desc = txt(accueil.querySelector(".debut p")); debut.paysage = true; }
    const ordre = Object.keys(PIECES), membres = (await Promise.all([...accueil.querySelectorAll("#tribu .membre")].map(async a => {
      const id = a.getAttribute("href").replace(/\.html$/, ""), d = await page(a.getAttribute("href")).catch(() => null), q = s => d ? [...d.querySelectorAll(s)] : [], ph = q(".fiche .photo")[0];
      return {id, page: a.getAttribute("href"), nom: txt(a.querySelector("strong")), sous: txt(a.querySelector("span")), couleur: couleur(a), img: a.querySelector("img").getAttribute("src"), alt: ph ? ph.alt : "", accroche: txt(q(".fiche p")[0]), etiquettes: q(".etiquettes li").map(txt), recit: q(".recit .mots p").map(txt), video: film(q(".recit a.video")[0])};
    }))).sort((a, b) => (ordre.indexOf(a.id) + 99) % 99 - (ordre.indexOf(b.id) + 99) % 99);
    // la vidéo « pour commencer » est sur le grand écran : son animal prend plutôt une vidéo récente qui le nomme
    const prises = new Set(debut ? [debut.id] : []); for (const m of membres) { const autre = v => videos.find(x => !prises.has(x.id) && x.titre.toLowerCase().includes(m.nom.toLowerCase())); if (!m.video || prises.has(m.video.id)) m.video = autre() || m.video || null; if (m.video) { const x = videos.find(v => v.id === m.video.id); if (x) m.video = {...x, titre: m.video.titre || x.titre}; prises.add(m.video.id); } }
    const h1 = accueil.querySelector(".accroche h1"), reseaux = [...accueil.querySelectorAll(".reseaux .reseau")].map(a => ({nom: txt(a.querySelector("strong")), sous: txt(a.querySelector("small")), href: a.href, couleur: ({tiktok: "#000000", youtube: "#d9042b", facebook: "#1662d6", instagram: "#c0246f"})[a.classList[1]] || "#0c1a2b"}));
    return {membres, debut, videos: videos.filter(v => !prises.has(v.id)), reseaux, plage: "images/plage-1600.jpg", plageAlt: accueil.querySelector(".plage") ? accueil.querySelector(".plage").alt : "", slogan: h1 ? [...h1.children].map(txt).join(" ") : "", mot: txt(accueil.querySelector(".accroche p"))};
  }
  async function lire(urls, max) {
    let b; for (const u of urls) { try { const r = await fetch(u); if (r.ok) { b = await r.blob(); break; } } catch {} } if (!b) throw new Error(urls[0]);
    try { let i = await createImageBitmap(b, {imageOrientation: "flipY", premultiplyAlpha: "none"}); if (i.width > max) { const j = await createImageBitmap(i, {resizeWidth: max, resizeHeight: Math.round(i.height * max / i.width), resizeQuality: "high"}); i.close(); i = j; } return {i, retournee: true}; }
    catch { const i = new Image(), u = URL.createObjectURL(b); try { i.src = u; await i.decode(); } finally { URL.revokeObjectURL(u); } return {i, retournee: false}; }
  }

  async function demarrer() {
    if (location.protocol === "file:") return secours("Ouverte par double-clic, cette page n'a pas le droit de lire les photos. Elle marche sur le site en ligne.");
    let T, RoundedBox, fusion, RoomEnvironment, site;
    try {
      [T, {mergeGeometries: fusion}, {RoomEnvironment}] = await Promise.all([import("three"), import("three/addons/utils/BufferGeometryUtils.js"), import("three/addons/environments/RoomEnvironment.js"), document.fonts ? Promise.race([attendre(3500), Promise.all(['800 80px Grandstander', '700 30px "TikTok Sans"', '600 30px "TikTok Sans"', '500 30px "TikTok Sans"'].map(f => document.fonts.load(f)))]).catch(() => {}) : 0]);
    } catch { return secours("Le moteur 3D n'a pas pu se charger. Vérifie ta connexion à internet et réessaie."); }
    let rendu; try { rendu = new T.WebGLRenderer({canvas: toile, antialias: true, powerPreference: "high-performance"}); } catch { return secours("Cet appareil ou ce navigateur n'affiche pas la 3D. Toute la tribu est aussi sur le site."); }
    jauge(.2); site = await lireSite(); const pl = tracerMaison(site), {zones, choses} = pl, plage = pl.plage, zv = zones.find(z => z.id === "videos"); for (const o of choses) if (o.type === "reseaux") o.liens = site.reseaux;
    rendu.toneMapping = T.NeutralToneMapping; rendu.toneMappingExposure = 1; rendu.info.autoReset = false; jauge(.3); await attendre(30);
    const animaux = sculpterTribu(T, mobile); for (const z of zones) if (z.piece && z.piece.animal) { animaux.copie(z.piece.animal); await attendre(10); } jauge(.5); await attendre(20);
    const m3 = batirMaison(T, pl, {fusion, mobile, animaux}), {scene, cliquables, anims, vivants, reflet, ciel} = m3; const pm = new T.PMREMGenerator(rendu); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; jauge(.75); await attendre(20);

    // ---------- Chemin ----------
    const courbe = new T.CatmullRomCurve3(pl.pts.map(([x, z]) => new T.Vector3(x, pl.OEIL, z)), false, "centripetal"); courbe.arcLengthDivisions = 1500; const emp = m3.empreintes(courbe, courbe.getLength()); // les empreintes au sol et le trait du plan
    zones.forEach((z, i) => z.i = i); choses.forEach(o => { o.etat = 0; o.image = o.type === "membre" ? [o.m.img] : o.type === "video" ? o.v.imgs : o.type === "photo" ? [o.img] : null; }); const images = choses.filter(o => o.image), jardin = zones[0];
    const accueil = {type: "groupe", nom: "La tribu", zone: jardin, membres: choses.filter(o => o.accueil), centre: new T.Vector3(0, .62, 2.9), x: 0, y: .62, z: 2.9, l: 4.1, h: 1.7, nx: 0, nz: 1};
    const cam = new T.PerspectiveCamera(60, 1, .08, 900), haut = new T.Vector3(0, 1, 0), W = () => innerWidth, H = () => innerHeight; let par, LONG = 1, fiches = [], focus = null, trans = null; const moi = {s: 0, v: 0}; let but = 0, cible = 0, sens = 0, repos = 0; // moi : où l'on est ; cible : l'arrêt visé
    // les arrêts dépendent de l'écran : sur un téléphone on recule davantage pour tout voir
    function tracer() {
      const u = par ? par.uDe(moi.s) : 0, bas = W() <= 760 && H() > 520, v = {w: W(), h: H(), fov: cam.fov, haut: bas ? 66 : 78, bas: bas ? 100 : 108, oeil: pl.OEIL}, y = pl.OEIL, portrait = cam.aspect < 1, cles = [], droit = (x, z, plus) => cles.push({x, y, z, cap: 0, pente: 0, ...plus});
      const face = (o, r, plus) => cles.push({...cadrer({x: o.centre.x, y: o.centre.y, z: o.centre.z, l: o.l, h: o.h, nx: o.nx, nz: o.nz, ...plus}, v, {dMin: 2.2, dMax: 7, ...r}), o, zone: o.zone}), film = o => ({h: o.h + .56, y: o.centre.y - .25}), biais = portrait ? 0 : .09;
      for (const z of zones) {
        if (z === jardin) { droit(0, 12.5, {arret: true, zone: z}); if (accueil.membres.length) face(accueil, {marge: 1.12, dMin: 4.4, dMax: 8, sol: -.06}); droit(0, 1.4); continue; }
        droit(z.xe, z.z0 + pl.EP / 2, {porte: z}); droit(z.xe, z.z0 - 1.1);
        if (z === plage) { for (const o of z.choses) face(o, {marge: o.type === "photo" ? 1.25 : 1.35, dMin: 3, sol: solPlage(o.x, z.z0 - o.z)}); const k = z.z0 - 11.6; droit(0, k, {y: y + solPlage(0, z.z0 - k), pente: portrait ? -.1 : -.17, arret: true, zone: z}); continue; }
        for (const o of z.choses) {
          if (o.type === "membre") face(o, {marge: 1.14, biais}); else if (o.type === "video") face(o, o.ecran ? {marge: 1.1, dMin: 4.7} : {marge: 1.08, biais}, film(o));
          else face(o, {marge: 1.06, dMin: 2.8}, portrait ? {y: 1.25, z: o.z, l: 1.9, h: 2.5} : {y: 1.42, z: z.z1 + .9, l: 4.5, h: 3.35}); // l'animal, avec son prénom au mur
        }
        droit(z.e * (z === zv ? 2.75 : 2.3), z.z1 + 1.4);
      }
      par = tracerParcours(cles); LONG = par.LONG; for (const c of cles) { if (c.o) c.o.s = c.s; if (c.porte) c.porte.s0 = c.s; } jardin.s0 = 0; for (const o of jardin.choses) o.s = accueil.s || 0; for (const z of zones) z.depart = par.arrets.find(c => c.zone === z).s;
      fiches = [...jardin.choses.filter(o => o.type === "lettre"), ...par.arrets.map(c => c.o).filter(o => o && o.type !== "animal" && o.type !== "groupe")]; fiches.forEach((o, i) => o.rang = i);
      moi.s = but = par.sDe(u); moi.v = 0; cible = Math.round(u); sens = 0;
    }
    const objectif = () => { cam.aspect = W() / H(); cam.fov = cam.aspect < .75 ? 72 : cam.aspect < 1.2 ? 64 : 58; cam.updateProjectionMatrix(); tracer(); }; objectif();

    // ---------- Caméra ----------
    const souris = {x: 0, y: 0, lx: 0, ly: 0}, tourne = {x: 0, y: 0, vx: 0, vy: 0}, v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), eul = new T.Euler(0, 0, 0, "YXZ"), qs = new T.Quaternion(), ou = {};
    function poseMarche(d, out) { par.pose(d, ou); out.p.set(ou.x, ou.y, ou.z); out.q.setFromEuler(eul.set(borne(ou.pente + tourne.vy, -1.3, 1.3), ou.cap + tourne.vx, 0)); return out; }
    function poseFace(o, out) { // face à l'objet, décalé pour laisser la place à la fiche
      const w = W(), h = H(), bas = w <= 760 && h > 520, pw = bas ? 0 : panneau.offsetWidth || 400, ph = bas ? Math.min(panneau.offsetHeight || h * .5, h * .54) : 0, h0 = bas ? 62 : 76, b0 = bas ? 14 : 44, L = o.l + .2, Ht = o.h + .2, tv = Math.tan(cam.fov * Math.PI / 360) * 2, dH = Math.max(80, h - ph - h0 - b0), dL = w - pw - (bas ? 24 : 80);
      const d = borne(Math.max(Ht / tv * h / dH, L / tv * h / dL), o.type === "lettre" ? 1.5 : 1, 7.6), pp = d * tv / h, dx = pw / 2 * pp, dy = (h0 + dH / 2 - h / 2) * pp; out.p.set(o.centre.x + o.nx * d + o.nz * dx, o.centre.y + dy, o.centre.z + o.nz * d - o.nx * dx); out.q.setFromAxisAngle(haut, o.ry); return out;
    }
    const pose = {p: new T.Vector3(), q: new T.Quaternion()}, de = {p: new T.Vector3(), q: new T.Quaternion()}, viser = o => focus ? poseFace(focus, o) : poseMarche(moi.s, o);
    const glisser = (d = 1.15) => { de.p.copy(cam.position); de.q.copy(cam.quaternion); trans = {t: 0, duree: d}; }; let nF = 0;
    async function fondu(faire) { const n = ++nF; voile.classList.add("noir"); await attendre(230); if (n !== nF) return; faire(); trans = null; charger(); await attendre(130); if (n === nF) voile.classList.remove("noir"); }

    // ---------- Marcher : d'arrêt en arrêt ----------
    const zoneEn = d => { for (let i = zones.length - 1; i > 0; i--) if (d >= zones[i].s0 - .3) return zones[i]; return jardin; };
    const reste = {v: 0, t: 0}, viserArret = u => { cible = borne(u, 0, par.arrets.length - 1); but = par.sDe(cible); }, poser = d => { moi.s = but = d; moi.v = 0; cible = par.uDe(d); sens = 0; tourne.x = tourne.y = 0; };
    // d est en arrêts : un cran de molette vaut un tiers d'arrêt, et quand la molette se tait on termine le mouvement jusqu'au prochain
    function avancer(d) {
      partir(); const n = performance.now(); if (focus) { fermer(); reste.t = n; return; } if (n - reste.t < 450) return;
      if (calme) { reste.v += d; if (Math.abs(reste.v) > .3) { const k = Math.sign(reste.v); reste.v = 0; reste.t = n + 200; sauter(par.sDe(Math.round(par.uDe(but)) + k)); } return; }
      const ici = par.uDe(moi.s); viserArret(borne(cible + d, ici - 2.4, ici + 2.4)); sens = Math.sign(d); repos = n;
    }
    const finir = () => { if (!sens) return; viserArret(sens > 0 ? Math.ceil(cible - .12) : Math.floor(cible + .12)); sens = 0; };
    function sauter(d, vite) { d = borne(d, 0, LONG); const u = par.uDe(d); if (!vite && !calme && !focus && Math.abs(u - par.uDe(moi.s)) < 2.6) { sens = 0; viserArret(u); return; } fondu(() => { poser(d); if (focus) { focus = null; fermerFiche(); } }); }
    function partir() { if (!indice.hidden && !indice.classList.contains("part")) { indice.classList.add("part"); setTimeout(() => indice.hidden = true, 450); } }
    const proche = () => par.arrets[Math.round(par.uDe(moi.s))].o || null; // ce que le visiteur a devant lui
    function voisine(k) { partir(); sauter(par.sDe(borne(Math.round(cible) + k, 0, par.arrets.length - 1))); }

    // ---------- Caresses ----------
    const coeurT = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#ff5d6c"; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(2, 34, 6, 8, 20, 8); x.bezierCurveTo(28, 8, 32, 16, 32, 20); x.bezierCurveTo(32, 16, 36, 8, 44, 8); x.bezierCurveTo(58, 8, 62, 34, 32, 56); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const coeurs = Array.from({length: 16}, () => { const c = new T.Sprite(new T.SpriteMaterial({map: coeurT, transparent: true, depthWrite: false, toneMapped: false})); c.visible = false; scene.add(c); return c; }); let nC = 0;
    function caresser(o) { partir(); o.joie = 2.2; for (let i = 0; i < 7; i++) { const c = coeurs[nC++ % coeurs.length]; c.position.copy(o.centre).add(v1.set((Math.random() - .5) * .4, .1, .22)); c.userData = {t: -i * .13, x: c.position.x, y: c.position.y, p: Math.random() * 6}; c.visible = true; c.material.opacity = 0; } }
    function animer(dt, t) {
      for (const c of coeurs) if (c.visible) { const u = c.userData; u.t += dt; if (u.t > 1.7) { c.visible = false; continue; } const k = Math.max(0, u.t) / 1.7; c.position.y = u.y + k * .75; c.position.x = u.x + Math.sin(u.p + k * 7) * .06; c.scale.setScalar(.05 + .1 * Math.sin(Math.min(1, k * 2.5) * Math.PI / 2)); c.material.opacity = u.t < 0 ? 0 : 1 - k * k; }
      for (const o of vivants) { if (!o.corps.parent.visible) continue; const h = o.corps.userData.tete; o.joie = Math.max(0, (o.joie || 0) - dt); let ly = 0, lx = 0, lz = Math.sin(t * .6 + o.x * 3) * .03;
        if (o.type === "animal") { v1.copy(cam.position); o.corps.worldToLocal(v1).sub(h.position); ly = borne(Math.atan2(v1.x, v1.z), -1.05, 1.05); lx = borne(-Math.atan2(v1.y, Math.hypot(v1.x, v1.z)), -.5, .35); } else { ly = Math.sin(t * .23 + o.x * 5) * .35 * doux(.3, .9, Math.sin(t * .31 + o.x * 9)); lx = -.05; }
        const j = Math.min(1, o.joie); lz += Math.sin(t * 5) * .22 * j; const k = 1 - Math.exp(-dt * 4.5); h.rotation.y += (ly - h.rotation.y) * k; h.rotation.x += (lx - h.rotation.x) * k; h.rotation.z += (lz - h.rotation.z) * k; const e = o.corps.children[0], f = 1 + Math.sin(t * 2.1 + o.x) * .006; e.scale.set(1, f, f); if (o.base === undefined) o.base = o.corps.rotation.y; o.corps.rotation.y = o.base + Math.sin(t * 13) * .035 * j; }
    }

    // ---------- Fiche ----------
    let rendre = null, ouvertA = 0;
    function ouvrir(o, direct) {
      if (o.type === "groupe") return o.membres.forEach(caresser); if (o.type === "animal") return caresser(o); partir(); const avant = focus; if (!avant) rendre = document.activeElement; if (avant === o) return;
      const loin = direct || calme || cam.position.distanceTo(o.centre) > 13 || (avant ? avant.zone : zoneEn(moi.s)) !== o.zone; remplir(o); fermerPlan(); panneau.hidden = false; corps.classList.add("ouverte"); panneau.scrollTop = 0; ouvertA = performance.now();
      const mettre = () => { focus = o; poser(o.s); souris.x = souris.y = 0; }; if (loin) fondu(mettre); else { glisser(); mettre(); }
      history.replaceState(null, "", o.type === "membre" ? "#" + o.m.id : location.pathname); if (!avant) panneau.querySelector(".fermer").focus({preventScroll: true});
    }
    const lienVideo = (v, t) => `<a class="bouton corail" data-video="${ech(v.id)}" href="${ech(v.href)}">${t}</a>`;
    function remplir(o) {
      const c = $("#panneau-corps"), h = t => `<h2 id="panneau-nom"${t.length > 22 ? ' class="long"' : ""}>${ech(t)}</h2>`; let x = "";
      if (o.type === "membre") { const m = o.m; x = `<p class="dessus">${ech(m.sous)}</p>${h(m.nom)}<ul class="etiquettes" style="--c:${ech(m.couleur)}">${m.etiquettes.map(e => `<li>${ech(e)}</li>`).join("")}</ul>${[m.accroche, ...m.recit].filter(Boolean).map(p => `<p>${ech(p)}</p>`).join("")}<div class="actions">${m.video ? lienVideo(m.video, "Voir sa vidéo") : ""}<button type="button" class="bouton" data-grand>Photo en grand</button></div>`; }
      if (o.type === "video") { const v = o.v; x = `${v.date ? `<p class="dessus">${ech(v.date)}</p>` : ""}${h(v.titre || "Vidéo du " + v.date)}${v.desc ? v.desc.split(/\n+/).filter(Boolean).map(p => `<p>${ech(p)}</p>`).join("") : ""}<div class="actions">${lienVideo(v, "Regarder la vidéo")}</div>`; }
      if (o.type === "photo") x = `${h(site.slogan || o.nom)}<p>${ech(site.mot)}</p><div class="actions"><button type="button" class="bouton" data-grand>Photo en grand</button></div>`;
      if (o.type === "reseaux") x = `${h("Suivre la tribu")}<div class="liens">${site.reseaux.map(r => `<a href="${ech(r.href)}" target="_blank" rel="noopener" style="--c:${r.couleur}"><strong>${ech(r.nom)}</strong>${ech(r.sous)}</a>`).join("")}</div>`;
      if (o.type === "lettre") x = `${h("Écrire à Virginy")}<p>Une question, un avis, un petit mot pour la tribu : c'est ici.</p><div class="actions"><a class="bouton corail" href="faq.html#ecrire">Écrire un message</a></div>`;
      c.innerHTML = x;
    }
    function fermerFiche() { panneau.hidden = true; corps.classList.remove("ouverte"); history.replaceState(null, "", location.pathname + location.search); if (panneau.contains(document.activeElement) || document.activeElement === corps) (rendre && rendre.isConnected && rendre !== corps ? rendre : toile).focus({preventScroll: true}); }
    function fermer(force) { if (!focus || (!force && performance.now() - ouvertA < 350)) return; if (calme) fondu(() => { focus = null; }); else { glisser(.95); focus = null; } fermerFiche(); }
    const pas = k => ouvrir(fiches[(focus.rang + k + fiches.length) % fiches.length]);
    const enGrand = o => { const i = grand.querySelector("img"); i.src = o.type === "photo" ? "images/plage.jpg" : o.image[0]; i.alt = o.type === "photo" ? o.alt : o.m.alt; grand.showModal(); }; grand.addEventListener("click", () => grand.close());
    panneau.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ferme) fermer(true); else if (b.dataset.pas) pas(+b.dataset.pas); else if ("grand" in b.dataset) enGrand(focus); });

    // ---------- Plan ----------
    let point = null, zoneVue = -1;
    function dessinerPlan() {
      const z = $("#plan-dessin"), z0 = zones[0].z0, fin = plage.z1, k = Math.max(5.2, (z.clientHeight - 12) / (z0 - fin)), l = pl.LARG * k, py = q => (z0 - q) * k + 3, px = x => (x + pl.LARG / 2) * k + 4, trait = Array.from({length: 260}, (_, i) => { const p = courbe.getPointAt(i / 259); return `${px(p.x).toFixed(1)},${py(p.z).toFixed(1)}`; }).join(" ");
      z.innerHTML = `<svg width="${l + 10}" height="${(z0 - fin) * k + 8}" aria-hidden="true">${zones.map(a => `<rect class="piece" data-i="${a.i}" x="4" y="${py(a.z0)}" width="${l}" height="${(a.z0 - a.z1) * k}" rx="9" fill="${ech(a.couleur)}"/>`).join("")}<rect x="4" y="${py(plage.z0 - 17)}" width="${l}" height="${5 * k}" rx="9" fill="#3b6f96"/><polyline points="${trait}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray=".1 7" stroke-linecap="round"/><circle r="8" fill="#ff7f59" stroke="#0c1a2b" stroke-width="3"/></svg>` + zones.map(a => { const n = a.choses.filter(o => o.type === "video").length; return `<button type="button" data-zone="${a.i}" style="top:${py(a.z0)}px;height:${(a.z0 - a.z1) * k}px;padding-left:${l + 24}px">${ech(a.titre || a.nom)}${a === zv ? ` <small>${n}</small>` : ""}</button>`; }).join("");
      point = {c: z.querySelector("circle"), px, py}; surPlan(true);
    }
    function surPlan(tout) { if (!point || plan.hidden) return; point.c.setAttribute("cx", point.px(pose.p.x)); point.c.setAttribute("cy", point.py(pose.p.z)); const i = zoneEn(moi.s).i; if (tout || i !== zoneVue) { zoneVue = i; plan.querySelectorAll("[data-zone]").forEach(b => +b.dataset.zone === i ? b.setAttribute("aria-current", "location") : b.removeAttribute("aria-current")); plan.querySelectorAll(".piece").forEach(r => r.classList.toggle("courante", +r.dataset.i === i)); } }
    function ouvrirPlan() { if (focus) fermer(true); plan.hidden = false; $("#b-plan").setAttribute("aria-expanded", true); dessinerPlan(); partir(); (plan.querySelector("[aria-current]") || plan.querySelector("button")).focus({preventScroll: true}); }
    function fermerPlan(r) { if (plan.hidden) return; plan.hidden = true; $("#b-plan").setAttribute("aria-expanded", false); if (r) $("#b-plan").focus({preventScroll: true}); }
    $("#b-plan").onclick = () => plan.hidden ? ouvrirPlan() : fermerPlan(true);
    plan.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.ferme) return fermerPlan(true); if (b.dataset.zone) { fermerPlan(true); sauter(zones[+b.dataset.zone].depart, true); } });

    // ---------- Barre ----------
    $("#avance").innerHTML = zones.map((a, i) => `<i style="--c:${ech(a === zv ? "#ff7f59" : a.couleur)};flex:${((zones[i + 1] ? zones[i + 1].s0 : LONG) - a.s0).toFixed(1)}"></i>`).join(""); const segments = [...$("#avance").children]; let dit, ditZ;
    const VERBE = {membre: "Faire connaissance", video: "Voir la vidéo", photo: "Voir la photo", reseaux: "Voir ses réseaux", lettre: "Écrire à Virginy", animal: "La caresser", groupe: "Les caresser"};
    function surBarre() {
      const a = zoneEn(moi.s), o = proche(); if (a !== ditZ) { ditZ = a; dit = undefined; $("#piece-nom").textContent = a.titre || a.nom; }
      if (o !== dit) { dit = o; const b = $("#b-voir"); b.disabled = !o; b.querySelector("b").textContent = o ? o.nom : a.titre || a.nom; b.querySelector("small").textContent = o ? VERBE[o.type] : moi.s > LONG / 2 ? "Merci de ta visite" : "Avance pour découvrir"; }
      segments.forEach((e, i) => { const d = zones[i].s0, f = zones[i + 1] ? zones[i + 1].s0 : LONG; e.style.setProperty("--k", borne((moi.s - d) / (f - d), 0, 1).toFixed(3)); }); $("#avance").setAttribute("aria-valuenow", Math.round(moi.s / LONG * 100)); $("#avance").setAttribute("aria-valuetext", a.titre || a.nom); $("#fin").hidden = !(moi.s > LONG - .3 && !focus && plan.hidden);
    }
    $("#b-voir").onclick = () => { const o = proche(); if (o) ouvrir(o); }; barre.querySelectorAll("[data-pas]").forEach(b => b.onclick = () => voisine(+b.dataset.pas)); $("#b-debut").onclick = () => sauter(0, true);

    // ---------- Molette, doigt, souris, clavier ----------
    addEventListener("wheel", e => { if (e.ctrlKey || dialogue() || !$("#chargement").classList.contains("part")) return; const p = e.target.closest(".panneau"); if (p) { const z = p === plan ? $("#plan-dessin") : p; if (p === plan || z.scrollHeight > z.clientHeight + 2) return; } e.preventDefault(); const u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1, d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * u; avancer(Math.abs(d) >= 80 ? borne(d / 290, -1, 1) : d / 400); }, {passive: false});
    let tenu = null, survol = null; const doigts = new Set();
    toile.addEventListener("pointerdown", e => { doigts.add(e.pointerId); if (e.button || doigts.size > 1) return; tenu = {id: e.pointerId, x: e.clientX, y: e.clientY, py: e.clientY, bouge: false, sens: null, v: 0, t: e.timeStamp, a: tourne.x, b: tourne.y}; try { toile.setPointerCapture(e.pointerId); } catch {} });
    toile.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse" && !tenu && !calme) { souris.x = e.clientX / W() * 2 - 1; souris.y = e.clientY / H() * 2 - 1; survol = {x: e.clientX, y: e.clientY}; } if (!tenu || e.pointerId !== tenu.id) return; const dx = e.clientX - tenu.x, dy = e.clientY - tenu.y;
      if (!tenu.bouge && Math.hypot(dx, dy) > 8) { tenu.bouge = true; tenu.sens = e.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx) ? "y" : "x"; toile.classList.add("tient"); } if (!tenu.bouge) return;
      if (tenu.sens === "y") { const d = (tenu.py - e.clientY) / (H() * .3), dt = Math.max(1, e.timeStamp - tenu.t); tenu.v = tenu.v * .6 + d / dt * .4; if (focus) { if (Math.abs(dy) > 60) fermer(true); } else avancer(d); } else if (!focus) { const k = cam.fov * Math.PI / 180 / H() * 1.35; tourne.x = borne(tenu.a + dx * k, -Math.PI, Math.PI); if (e.pointerType === "mouse") tourne.y = borne(tenu.b + dy * k, -1, 1); } // regarder librement autour de soi
      tenu.py = e.clientY; tenu.t = e.timeStamp;
    });
    const lacher = e => { doigts.delete(e.pointerId); if (!tenu || e.pointerId !== tenu.id) return; const t = tenu; tenu = null; toile.classList.remove("tient"); if (e.type === "pointercancel") return; if (!t.bouge) return toucher(e.clientX, e.clientY); if (focus && t.sens === "x") { const d = e.clientX - t.x; if (Math.abs(d) > 50) pas(d < 0 ? 1 : -1); return; } if (!focus && t.sens === "y" && !calme) { if (e.timeStamp - t.t < 80) avancer(borne(t.v * 160, -.8, .8)); finir(); } };
    toile.addEventListener("pointerup", lacher); toile.addEventListener("pointercancel", lacher); document.addEventListener("pointerleave", () => { souris.x = souris.y = 0; });
    const rayon = new T.Raycaster(), pt = new T.Vector2();
    function sous(x, y) { pt.set(x / W() * 2 - 1, 1 - y / H() * 2); rayon.setFromCamera(pt, cam); const ob = cliquables.filter(c => c.userData.o.zone.groupe.visible), t = rayon.intersectObjects(ob, false)[0]; if (!t) return null; const m = []; for (const z of zones) if (z.groupe.visible) m.push(...z.murs); rayon.far = t.distance - .12; const cache = rayon.intersectObjects(m, false)[0]; rayon.far = Infinity; return cache ? null : t.object.userData.o; }
    function toucher(x, y) { const o = sous(x, y); if (o && o === focus) { if (o.type === "video") return $("#panneau-corps [data-video]").click(); if (o.type === "membre" || o.type === "photo") return enGrand(o); return; } if (o) return ouvrir(o); if (focus) fermer(true); else partir(); }
    addEventListener("keydown", e => {
      if (dialogue() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (k === "Escape") { if (!plan.hidden) return fermerPlan(true); if (focus) fermer(true); return; } if (e.target.closest("#plan")) return; const bouton = e.target.closest("button,a");
      if (focus) { if (k === "ArrowLeft") pas(-1); else if (k === "ArrowRight") pas(1); return; } const m = {ArrowUp: 1, ArrowRight: 1, PageDown: 1, z: 1, w: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: -1, s: -1}[k]; // flèche haut = avancer, comme on marche
      if (m) voisine(m); else if (k === " " && !bouton) voisine(e.shiftKey ? -1 : 1); else if (k === "Home") sauter(0); else if (k === "End") sauter(LONG); else if (k === "Enter" && !bouton) { const o = proche(); if (o) ouvrir(o); } else return; e.preventDefault();
    });

    // ---------- Images selon la distance ----------
    let enCours = 0, sale = 3; const attentes = [], MAX = mobile ? 540 : 900;
    function vider(o) { o.tex.dispose(); if (o.cart) o.cart.dispose(); o.mat.dispose(); o.tex = o.cart = o.mat = null; o.etat = 0; o.toile.material = m3.attente; if (o.cartel) { const m = o.cartel.material; m.map = null; m.color.set(0x1d3550); m.needsUpdate = true; } }
    function charger() { const la = zoneEn(moi.s), file = []; for (const o of images) { const d = Math.abs(o.s - moi.s); o.d = o === focus ? -1 : d; const v = d < 42 || o.zone === la; if (o.etat && !v && d > 62) vider(o); else if (v && !o.etat && !o.occupe && !(o.rate > 2)) file.push(o); } file.sort((a, b) => a.d - b.d); while (enCours < 4 && file.length) prendre(file.shift()); }
    async function prendre(o) { o.occupe = true; enCours++; try { attentes.push([o, await lire(o.image, o.type === "photo" || o.ecran ? 1600 : MAX)]); } catch { o.rate = (o.rate || 0) + 1; o.occupe = false; } finally { enCours--; } }
    function poserTexture() {
      const x = attentes.shift(); if (!x) return; const [o, {i, retournee}] = x, t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.flipY = !retournee; t.anisotropy = Math.min(8, rendu.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
      const r = i.width / i.height / (o.l / o.h); if (r > 1) { t.repeat.x = 1 / r; t.offset.x = (1 - 1 / r) / 2; } else { t.repeat.y = r; t.offset.y = (1 - r) / 2; } rendu.initTexture(t); o.tex = t; o.etat = 1; o.occupe = false; o.mat = new T.MeshBasicMaterial({map: t, toneMapped: false}); o.toile.material = o.mat;
      if (o.cartel) { o.cart = o.faireCartel(); const m = o.cartel.material; m.map = o.cart; m.color.set(0xffffff); m.toneMapped = false; m.needsUpdate = true; } sale = 2;
    }

    // ---------- Reflet du parquet ----------
    const miroir = new T.WebGLRenderTarget(16, 16, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter}), cam2 = new T.PerspectiveCamera(); reflet.uMiroir.value = miroir.texture; const niveau = {miroir: !mobile, ratio: Math.min(devicePixelRatio, mobile ? 1.75 : 2)};
    function refleter() {
      cam2.position.set(cam.position.x, -cam.position.y, cam.position.z); v1.set(0, 0, -1).applyQuaternion(cam.quaternion); v1.y *= -1; v2.set(0, 1, 0).applyQuaternion(cam.quaternion); v2.y *= -1; cam2.up.copy(v2); cam2.lookAt(v3.copy(cam2.position).add(v1)); cam2.updateMatrixWorld(); cam2.projectionMatrix.copy(cam.projectionMatrix); cam2.projectionMatrixInverse.copy(cam.projectionMatrixInverse); reflet.uMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam2.projectionMatrix).multiply(cam2.matrixWorldInverse);
      const c = [], i = zoneEn(moi.s).i; for (const z of zones) { for (const f of z.sols) f.visible = false; if (z.groupe.visible && (Math.abs(z.i - i) > 1 || !z.sols.length)) { z.groupe.visible = false; c.push(z); } } emp.visible = false; m3.pelouse.visible = false; reflet.uForce.value = 0; rendu.setRenderTarget(miroir); rendu.clear(); rendu.render(scene, cam2); rendu.setRenderTarget(null); for (const z of zones) for (const f of z.sols) f.visible = true; for (const z of c) z.groupe.visible = true; emp.visible = true; m3.pelouse.visible = true; reflet.uForce.value = 1;
    }
    function taille() { const w = W(), h = H(); rendu.setPixelRatio(niveau.ratio); rendu.setSize(w, h, false); objectif(); const k = Math.min(.5, 900 / w) * Math.min(niveau.ratio, 1.5); miroir.setSize(Math.max(2, w * k | 0), Math.max(2, h * k | 0)); sale = 3; if (!plan.hidden) dessinerPlan(); }
    addEventListener("resize", taille); toile.addEventListener("webglcontextlost", e => { e.preventDefault(); arret = true; secours("La carte graphique a coupé l'affichage 3D. Réessaie, ou retrouve la tribu sur le site."); });

    // ---------- Lumière des animaux et heure du jour ----------
    const LU = animaux.lumiere, jour = {s: new T.Vector3(), c: new T.Color(.98, .93, .84), h: new T.Color(.7, .71, .73), b: new T.Color(.4, .34, .3)}, soir = {s: new T.Vector3(.045, .3, -1).normalize(), c: new T.Color(2.1, 1.0, .42), h: new T.Color(.40, .27, .31), b: new T.Color(.34, .21, .15)};
    function eclairer() { const z = zoneEn(moi.s), k = doux(zv.s0 + 1, zv.s0 + 7, moi.s), p = doux(plage.s0 - 3, plage.s0, moi.s); ciel.material.uniforms.uSoir.value = k; ciel.position.copy(cam.position); jour.s.set(z.cp ? -z.cp * .55 : .35, .62, .55).normalize(); LU.uSoleil.value.lerpVectors(jour.s, soir.s, p).normalize(); LU.uCle.value.lerpColors(jour.c, soir.c, p); LU.uCiel.value.lerpColors(jour.h, soir.h, p); LU.uSol.value.lerpColors(jour.b, soir.b, p); }

    // ---------- Boucle ----------
    let avant = 0, arret = false, tic = 0, temps = 0, lenteurs = [], alertes = 0, aise = 0, debut = 0, vuAvant = [-9, 0, 0, 0, 0, 0, 0];
    function image(dt) {
      temps += dt; if (sens && !(tenu && tenu.sens === "y") && performance.now() - repos > 170) finir();
      if (Math.abs(but - moi.s) > .0005 || Math.abs(moi.v) > .001) rejoindre(moi, but, dt, .62, 6); else moi.s = but;
      const k = 1 - Math.exp(-dt * 5), f = focus ? .3 : 1; souris.lx += (souris.x * f - souris.lx) * k; souris.ly += (souris.y * f - souris.ly) * k;
      if (!tenu && Math.abs(but - moi.s) > .1) { const q = Math.exp(-dt * 3); tourne.x *= q; tourne.y *= q; } const g = 1 - Math.exp(-dt * 12); tourne.vx += (tourne.x - tourne.vx) * g; tourne.vy += (tourne.y - tourne.vy) * g;
      viser(pose); pose.q.multiply(qs.setFromEuler(eul.set(-souris.ly * .025, -souris.lx * .045, 0))); // la souris ne donne qu'un léger relief : le cadrage reste juste
      if (trans) { trans.t += dt / trans.duree; if (trans.t >= 1) trans = null; else { const t = trans.t, e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; pose.p.lerpVectors(de.p, pose.p, e); pose.q.slerpQuaternions(de.q, pose.q, e); } }
      cam.position.copy(pose.p); cam.quaternion.copy(pose.q); cam.updateMatrixWorld(); const i = zoneEn(moi.s).i; for (const z of zones) z.groupe.visible = Math.abs(z.i - i) <= (z.i === 0 || z === plage ? 1 : 2); eclairer();
      if (!calme || coeurs.some(c => c.visible)) animer(dt, temps); if (!calme) { ciel.material.uniforms.uT.value = temps; for (const a of anims) if (a.z.groupe.visible) a.f(temps); sale = Math.max(sale, 1); }
      tic += dt; if (tic > .15) { tic = 0; charger(); if (survol && !tenu) { toile.classList.toggle("main", !!sous(survol.x, survol.y)); survol = null; } } poserTexture();
      const n = [pose.p.x, pose.p.y, pose.p.z, pose.q.x, pose.q.y, pose.q.z, pose.q.w]; if (n.some((v, j) => Math.abs(v - vuAvant[j]) > 2e-5)) { vuAvant = n; sale = Math.max(sale, 2); } if (coeurs.some(c => c.visible)) sale = Math.max(sale, 1);
      if (sale > 0) { sale--; rendu.info.reset(); if (niveau.miroir && zones.some(z => z.sols.length && Math.abs(z.i - i) <= 1)) refleter(); else reflet.uForce.value = 0; rendu.render(scene, cam); surBarre(); surPlan(); return true; }
    }
    function boucle(t) {
      if (arret) return; requestAnimationFrame(boucle); const brut = (t - avant) / 1000; avant = t; if (dialogue()) return; const fait = image(borne(brut, .001, .05)); if (!debut) debut = t; if (!fait || brut > .2 || t - debut < 4000) return;
      // si l'appareil peine, on allège : d'abord le reflet, puis la finesse
      lenteurs.push(brut); if (lenteurs.length < 50) return; const m = lenteurs.sort((a, b) => a - b)[25]; lenteurs = [];
      if (m > .026) { aise = 0; if (++alertes < 2) return; alertes = 0; if (niveau.miroir) niveau.miroir = false; else if (niveau.ratio > .9) { niveau.ratio = Math.max(.85, niveau.ratio * .8); taille(); } } else { alertes = 0; if (m < .0175 && !mobile && !niveau.miroir && !niveau.rendu && ++aise > 5) { niveau.rendu = true; niveau.miroir = true; niveau.ratio = Math.min(devicePixelRatio, 2); taille(); } }
    }

    // ---------- Arrivée ----------
    const ancre = () => { const h = decodeURIComponent(location.hash.slice(1)); return choses.find(o => o.type === "membre" && o.m.id === h) || zones.find(z => z.id === h); };
    taille(); const la = ancre(); if (la) poser(la.depart ?? la.s); image(.016); jauge(.85);
    const premieres = images.filter(o => Math.abs(o.s - moi.s) < 40).sort((a, b) => a.s - b.s).slice(0, 4), t0 = performance.now(); while (premieres.some(o => !o.etat && !(o.rate > 2)) && performance.now() - t0 < 6000) { charger(); poserTexture(); await attendre(40); }
    for (const z of zones) z.groupe.visible = true; rendu.compile(scene, cam); jauge(1); sale = 3; image(.016); barre.hidden = false; $("#chargement").classList.add("part"); setTimeout(() => $("#chargement").hidden = true, 800);
    indice.querySelector("span").textContent = doigt ? "Glisse vers le haut : la suite vient à toi. Touche ce qui t'intéresse" : "Un coup de molette, et la suite vient à toi. Clique sur ce qui t'intéresse"; if (la && la.m) ouvrir(la, true); else indice.hidden = false;
    addEventListener("hashchange", () => { const a = ancre(); if (!a) return; if (a.type) ouvrir(a); else sauter(a.depart, true); }); requestAnimationFrame(t => { avant = t; boucle(t); });
    window.MAISON = {image, sauter, ouvrir, fermer, choses, zones, rendu, niveau, scene, cam, site, avancer, proche, get par() { return par; }, get LONG() { return LONG; }, get s() { return moi.s; }, set s(v) { poser(v); }, get focus() { return focus; }}; // pour les essais
  }
  demarrer().catch(e => { console.error(e); secours("La visite a rencontré un problème. Toute la tribu est aussi sur le site."); });
})();
