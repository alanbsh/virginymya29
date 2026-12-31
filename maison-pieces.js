// ============================================================
//  LA MAISON EN 3D — l'ambiance de chaque pièce
// ------------------------------------------------------------
//  Rien à écrire ici pour les textes, les photos et les vidéos :
//   - la tribu vient de index.html (partie « La tribu ») et des
//     pages mya.html, vicky.html, bonny.html, virginy.html
//   - les vidéos viennent de videos.xml, mis à jour par GitHub
//  Un nouveau membre ajouté dans index.html a sa pièce tout seul.
//
//  sol     couleur du parquet      tapis   couleurs du tapis
//  decor   salon | panier | jeux | grimpe | (rien)
//  animal  la figurine : mya | vicky | bonny | (rien)
//  L'ordre des lignes est l'ordre de la visite.
// ============================================================
const PIECES = {
  virginy: {sol: "#e2c39a", tapis: ["#fff6ec", "#f7cdb8"], decor: "salon"},
  mya:     {sol: "#e6cda8", tapis: ["#ffffff", "#5c9fcf"], decor: "panier", animal: "mya"},
  vicky:   {sol: "#d9b286", tapis: ["#fff3e2", "#0c1a2b"], decor: "jeux",   animal: "vicky"},
  bonny:   {sol: "#ead2b4", tapis: ["#ffffff", "#e8788a"], decor: "grimpe", animal: "bonny"}
};
const PIECE_NEUVE = {sol: "#e2c39a", tapis: ["#ffffff", "#a5d4f5"], decor: ""};
const SALLE_VIDEO = {couleur: "#2b4f7a", sol: "#8a6a50", tapis: ["#ff7f59", "#f9b0b8"], combien: 9};
