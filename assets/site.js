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
     Clair par defaut, et un bouton dans l'entete pour changer. La fenetre
     « De jour ou de nuit ? » a ete retiree le 2026-12-28 : une question
     posee avant meme que le visiteur ait lu une ligne. */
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
