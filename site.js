/* ---------- Thème clair / sombre ---------- */
document.querySelector('.theme').addEventListener('click', function(){
  var racine = document.documentElement;
  racine.dataset.theme = racine.dataset.theme === 'dark' ? 'light' : 'dark';
  try{ localStorage.setItem('vm29-theme', racine.dataset.theme); }catch(e){}
});

/* ---------- Partager ---------- */
document.querySelector('.partager').addEventListener('click', async function(){
  var bouton = this;
  if(navigator.share){
    try{ await navigator.share({title:document.title, url:location.href}); }catch(e){}
    return;
  }
  try{
    await navigator.clipboard.writeText(location.href);
    bouton.textContent = 'Lien copié';
    setTimeout(function(){ bouton.textContent = 'Partager la page'; }, 2000);
  }catch(e){ prompt('Copie ce lien :', location.href); }
});

/* ---------- Lecture des vidéos sans quitter le site ---------- */
document.addEventListener('click', function(e){
  var lien = e.target.closest('a[data-video]');
  // YouTube refuse la lecture intégrée quand la page est ouverte depuis le disque.
  if(!lien || e.ctrlKey || e.metaKey || e.shiftKey || location.protocol === 'file:') return;
  e.preventDefault();

  var lecteur = document.createElement('dialog');
  lecteur.className = 'lecteur' + (lien.href.includes('/shorts/') ? '' : ' paysage');
  lecteur.setAttribute('aria-label', 'Lecture de la vidéo');
  lecteur.innerHTML =
    '<div class="barre"><a target="_blank" rel="noopener">Voir sur YouTube</a><button type="button">Fermer</button></div>' +
    '<iframe title="Vidéo YouTube" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  lecteur.querySelector('a').href = lien.href;
  lecteur.querySelector('iframe').src =
    'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(lien.dataset.video) + '?autoplay=1&playsinline=1&rel=0';
  lecteur.addEventListener('click', function(ev){
    if(ev.target === lecteur || ev.target.tagName === 'BUTTON') lecteur.close();
  });
  lecteur.addEventListener('close', function(){ lecteur.remove(); lien.focus(); });
  document.body.append(lecteur);
  lecteur.showModal();
});

/* ---------- Dernières vidéos ----------
   videos.xml est recopié depuis la chaîne YouTube toutes les heures par GitHub (.github/workflows/site.yml).
   Si ça ne répond pas, les vidéos écrites dans index.html restent affichées. */
var grille = document.getElementById('grille-videos');
if(grille && location.protocol !== 'file:') chargerVideos();

async function chargerVideos(){
  try{
    var reponse = await fetch('videos.xml');
    if(!reponse.ok) return;
    var xml = new DOMParser().parseFromString(await reponse.text(), 'text/xml');
    var videos = [...xml.getElementsByTagName('entry')].slice(0, 8).map(carteVideo);
    if(videos.length) grille.replaceChildren(...videos);
  }catch(e){}
}

function carteVideo(entree){
  var id = entree.getElementsByTagName('yt:videoId')[0].textContent;
  var titre = nettoyerTitre(entree.getElementsByTagName('title')[0].textContent);
  var date = new Date(entree.getElementsByTagName('published')[0].textContent)
    .toLocaleDateString('fr-FR', {day:'numeric', month:'long'});

  var lien = document.createElement('a');
  lien.className = 'video';
  lien.dataset.video = id;
  lien.href = entree.getElementsByTagName('link')[0].getAttribute('href');

  var image = new Image();
  image.alt = titre ? '' : 'Vidéo de la tribu';
  image.loading = 'lazy';
  image.onerror = function(){ image.onerror = null; image.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
  image.src = 'https://i.ytimg.com/vi/' + id + '/oardefault.jpg';

  var infos = document.createElement('span');
  infos.className = 'infos';
  if(titre) infos.append(texte('titre', titre));
  infos.append(texte('date', date));
  lien.append(image, infos);
  return lien;
}

function texte(classe, contenu){
  var el = document.createElement('span');
  el.className = classe;
  el.textContent = contenu;
  return el;
}

/* Enlève les #hashtags et les emojis répétés, met une majuscule. */
function nettoyerTitre(t){
  t = t.replace(/#[^\s#]+/g, '').replace(/(\p{Extended_Pictographic})\1+/gu, '$1').replace(/\s+/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/* ---------- Flèches du défilement des vidéos ---------- */
document.querySelectorAll('.fleches button').forEach(function(bouton){
  bouton.addEventListener('click', function(){
    grille.scrollBy({left: bouton.value * grille.clientWidth * .7, behavior:'smooth'});
  });
});

/* ---------- Formulaire de la page Questions ---------- */
var formulaire = document.getElementById('formulaire');
if(formulaire) formulaire.addEventListener('submit', async function(e){
  e.preventDefault();
  var bouton = formulaire.querySelector('button');
  var retour = document.getElementById('retour-envoi');
  bouton.disabled = true;
  retour.textContent = 'Envoi en cours…';
  try{
    var reponse = await fetch(formulaire.action, {method:'POST', body:new FormData(formulaire), headers:{Accept:'application/json'}});
    if(!reponse.ok) throw 0;
    formulaire.reset();
    retour.textContent = 'Message envoyé, merci ! Virginy le lira.';
  }catch(err){
    retour.textContent = "Le message n'est pas parti. Vérifie ta connexion et réessaie.";
  }
  bouton.disabled = false;
});
