/* =====================================================================
   LOCWEB — le script commun.

   Le menu telephone, les apparitions au defilement et le theme clair
   ou sombre. Rien ici n'est necessaire pour lire la
   page : sans JavaScript, le site reste entierement navigable.
   ===================================================================== */
(function () {
  'use strict';

  /* --- L'entete se pose des qu'on quitte le haut de la page ---------- */
  var entete = document.getElementById('entete');
  if (entete) {
    var sentinelle = document.createElement('div');
    sentinelle.style.cssText = 'position:absolute;top:0;height:1px;width:1px;pointer-events:none';
    document.body.prepend(sentinelle);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) entete.removeAttribute('data-pose');
        else entete.setAttribute('data-pose', '');
      }).observe(sentinelle);
    } else {
      entete.setAttribute('data-pose', '');
    }
  }

  /* --- Le menu telephone --------------------------------------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu-mobile');
  if (burger && menu) {
    var fermer = function () {
      menu.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Ouvrir le menu');
    };
    burger.addEventListener('click', function () {
      var ouvrir = menu.hidden;
      menu.hidden = !ouvrir;
      burger.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
      burger.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fermer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
  }

  /* --- Le theme clair ou sombre (2026-12-19) --------------------------
     Clair par defaut. A la premiere visite, deux cartes proposent le
     choix. Fabriquees ici, donc absentes du HTML ; elles arrivent apres
     le premier geste (ou 2,5 s) et, sur telephone, n'occupent qu'un
     panneau en bas : Google ne penalise que ce qui cache la page. */
  var racine = document.documentElement, CLE = 'locweb-theme';
  var memoire = function (v) {
    try { if (v) localStorage.setItem(CLE, v); return localStorage.getItem(CLE); } catch (e) { return 'clair'; }
  };
  var etatBoutons = function () {
    document.querySelectorAll('[data-theme-bascule]').forEach(function (b) {
      b.setAttribute('aria-pressed', racine.dataset.theme === 'sombre' ? 'true' : 'false');
    });
  };
  var poser = function (theme) {
    memoire(theme);
    var appliquer = function () {
      racine.dataset.theme = theme;
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = theme === 'sombre' ? '#0F0F11' : '#FFFFFF';
      etatBoutons();
    };
    if (theme !== racine.dataset.theme && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(appliquer);
    else appliquer();
  };
  etatBoutons();
  document.querySelectorAll('[data-theme-bascule]').forEach(function (b) {
    b.addEventListener('click', function () { poser(racine.dataset.theme === 'sombre' ? 'clair' : 'sombre'); });
  });

  /* Beziers, la cathedrale sur sa colline et le Pont Vieux : de jour, de nuit. */
  var paysage = function (nuit) {
    var c = nuit
      ? { ciel: '#17171A', bas: '#4A1611', loin: '#2A2A30', ville: '#0B0B0D', pont: '#222227', eau: '#34110E', astre: '#F5F5F7', vitre: '#FFB4A8' }
      : { ciel: '#FFD9D4', bas: '#FFF6F4', loin: '#F7C2BB', ville: '#D42419', pont: '#A81A11', eau: '#FFE3DF', astre: '#FF5A4E', vitre: '#FFD9D4' };
    var id = nuit ? 'cielNuit' : 'cielJour', arches = '', x;
    for (x = 8; x < 240; x += 34) arches += '<path d="M' + x + ' 120v-6a11 11 0 0 1 22 0v6z" fill="' + c.eau + '"/>';
    return '<svg viewBox="0 0 240 132" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + c.ciel + '"/><stop offset="1" stop-color="' + c.bas + '"/></linearGradient></defs>'
      + '<rect width="240" height="132" fill="url(#' + id + ')"/>'
      + (nuit
        ? '<path d="M60 22a15 15 0 1 0 14 21 12.5 12.5 0 0 1-14-21z" fill="' + c.astre + '"/><g fill="#fff"><circle cx="24" cy="24" r="1.3"/><circle cx="98" cy="18" r="1.5"/><circle cx="190" cy="22" r="1.5"/><circle cx="218" cy="46" r="1.2"/><circle cx="34" cy="62" r="1.2"/><circle cx="206" cy="12" r="1"/></g>'
        : '<circle cx="56" cy="38" r="26" fill="' + c.astre + '" opacity=".18"/><circle cx="56" cy="38" r="16" fill="' + c.astre + '"/><g fill="#fff"><rect x="182" y="24" width="38" height="9" rx="4.5"/><rect x="192" y="17" width="18" height="12" rx="6"/><rect x="88" y="16" width="26" height="7" rx="3.5"/></g>')
      + '<path d="M0 92q50-26 110-12t130-10v50H0z" fill="' + c.loin + '"/>'
      + '<path d="M70 104q24-24 66-26 46 0 70 26z" fill="' + c.ville + '"/>'
      + '<path d="M118 80V40h3v-5h3v5h4v-5h3v5h3v40zM134 80V54l16-7 16 7v26zM166 80V50h3v-4h3v4h3v30zM96 88V76l8-6 8 6v12zM178 90V78l8-5 8 5v12z" fill="' + c.ville + '"/>'
      + '<g fill="' + c.vitre + '"><path d="M124 48h4v7h-4zM124 60h4v7h-4z"/><circle cx="150" cy="60" r="4"/><path d="M141 68h3.5v8H141zM148.3 68h3.5v8h-3.5zM155.5 68h3.5v8h-3.5zM102 78h4v5h-4zM184 80h4v5h-4z"/></g>'
      + '<rect y="120" width="240" height="12" fill="' + c.eau + '"/><path d="M0 100h240v20H0z" fill="' + c.pont + '"/>' + arches + '</svg>';
  };

  var proposer = function () {
    if (memoire() || document.querySelector('.theme-choix')) return;
    var d = document.createElement('dialog');
    d.className = 'theme-choix';
    d.setAttribute('aria-labelledby', 'theme-choix-titre');
    d.setAttribute('data-nosnippet', '');
    d.innerHTML = '<button class="theme-fermer" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
      + '<h2 id="theme-choix-titre">De jour ou de nuit ?</h2><p>Choisissez l’affichage qui vous repose les yeux.</p>'
      + '<div class="theme-cartes"><button class="theme-carte" type="button" data-choix="clair">' + paysage(false) + '<span>Thème clair</span></button>'
      + '<button class="theme-carte" type="button" data-choix="sombre">' + paysage(true) + '<span>Thème sombre</span></button></div>';
    document.body.appendChild(d);
    var finir = function (theme) {
      if (!d.isConnected) return;
      if (d.open) d.close();
      d.remove();
      poser(theme);
    };
    d.addEventListener('click', function (e) {
      var carte = e.target.closest('[data-choix]');
      if (carte) finir(carte.dataset.choix);
      else if (e.target === d || e.target.closest('.theme-fermer')) finir(racine.dataset.theme);
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); finir(racine.dataset.theme); });
    // Telephone : panneau non bloquant, sans deplacer le focus ni voiler la page.
    if (matchMedia('(max-width: 760px)').matches || !d.showModal) d.setAttribute('open', '');
    else d.showModal();
  };
  if (!memoire()) {
    var lance = false;
    var armer = function () { if (!lance) { lance = true; setTimeout(proposer, 400); } };
    ['scroll', 'pointermove', 'keydown'].forEach(function (g) { window.addEventListener(g, armer, { once: true, passive: true }); });
    setTimeout(armer, 2500);
  }

  /* --- Le panneau des services se referme quand on clique ailleurs ---- */
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.nav-services[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });

  /* --- Les apparitions ------------------------------------------------ */
  var aReveler = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Array.prototype.forEach.call(aReveler, function (e) { e.classList.add('vu'); });
  } else {
    var oeil = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('vu');
        oeil.unobserve(e.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(aReveler, function (e) { oeil.observe(e); });
  }

  var annee = document.getElementById('annee');
  if (annee) annee.textContent = new Date().getFullYear();

  /* --- La barre de lecture des guides (2026-10-04) -------------------
     Elle se remplit a mesure qu'on descend, comme dans une appli de
     lecture : on sait ou on en est, et combien il reste. */
  var lecture = document.querySelector('.barre-lecture i');
  if (lecture) {
    var demande = false;
    var maj = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      lecture.style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 0) + '%';
      demande = false;
    };
    window.addEventListener('scroll', function () {
      if (!demande) { demande = true; requestAnimationFrame(maj); }
    }, { passive: true });
    maj();
  }
})();
