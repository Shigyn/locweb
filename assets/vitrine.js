/* =====================================================================
   LOCWEB : les sites de clients en haut de l'accueil.

   1. Le site change toutes les 5 secondes (Nicolas, 2026-12-31). Les
      images suivantes ne se chargent qu'une fois la page prete, une a
      une : l'accueil s'ouvre aussi vite qu'avant. Le relais s'arrete
      sous la souris ou le clavier, hors de l'ecran et onglet cache.
   2. Dans le telephone, le site defile au rythme ou le visiteur fait
      defiler la page.

   Sans JavaScript, ou si le visiteur a demande a reduire les
   animations, on voit simplement le premier site.
   ===================================================================== */
(function () {
  'use strict';
  var vit = document.querySelector('[data-vitrine]');
  if (!vit || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ordi = vit.querySelector('.vit-ordi'), tel = vit.querySelector('.vit-tel');
  var legende = document.querySelector('[data-legende]');
  var sites = JSON.parse(vit.getAttribute('data-vitrine'));
  var DUREE = 5000;

  /* ---------- le telephone defile avec la page ---------- */
  var prevu = false;
  function poser() {
    prevu = false;
    var r = tel.getBoundingClientRect(), h = window.innerHeight;
    if (r.bottom < -50 || r.top > h + 50) return;
    /* Le depart : la ou se trouve le telephone quand on arrive sur la
       page, ou son entree a l'ecran s'il est plus bas (sur telephone). */
    var depart = Math.min(r.top + window.scrollY, h * .55);
    var p = Math.max(0, Math.min(1, (depart - r.top) / (depart + r.height * .3)));
    [].forEach.call(tel.children, function (image) {
      var course = Math.max(0, image.offsetHeight - tel.clientHeight);
      image.style.transform = 'translate3d(0,' + (-p * course).toFixed(1) + 'px,0)';
    });
  }
  function demander() { if (!prevu) { prevu = true; requestAnimationFrame(poser); } }
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);

  /* ---------- le relais ---------- */
  sites[0].images = [ordi.querySelector('img'), tel.querySelector('img')];
  if (sites[0].images[1].complete) demander(); else sites[0].images[1].addEventListener('load', demander);

  function charger(site) {
    if (site.pret) return site.pret;
    site.images = [[ordi, site.ordi, 'Le site de ' + site.nom + ', créé par LocWeb'], [tel, site.tel, '']].map(function (x) {
      var i = new Image();
      i.className = 'vit-cache vit-couche';
      i.alt = x[2]; i.src = '/assets/' + x[1] + '.webp';
      i.setAttribute('aria-hidden', 'true');
      x[0].appendChild(i);
      return i;
    });
    site.pret = Promise.all(site.images.map(function (i) { return i.decode(); }));
    return site.pret;
  }
  sites[0].pret = Promise.resolve();

  var n = 0, visible = true, arret = false, occupe = false;
  function montrer(site, oui) {
    site.images.forEach(function (i) {
      i.classList.toggle('vit-cache', !oui);
      if (oui) i.removeAttribute('aria-hidden'); else i.setAttribute('aria-hidden', 'true');
    });
  }
  function suivant() {
    if (arret || !visible || document.hidden || occupe) return;
    var s = sites[(n + 1) % sites.length];
    occupe = true;
    charger(s).then(function () {
      demander();
      requestAnimationFrame(function () {
        montrer(sites[n], false); montrer(s, true);
        n = sites.indexOf(s);
        legende.style.opacity = 0;
        setTimeout(function () {
          legende.innerHTML = '<b></b>, ' + s.suite + '.';
          legende.firstChild.textContent = s.nom;
          legende.style.opacity = 1;
        }, 300);
        occupe = false;
        charger(sites[(n + 1) % sites.length]).catch(function () {});
      });
    }).catch(function () { var ici = sites[n]; sites.splice(sites.indexOf(s), 1); n = sites.indexOf(ici); occupe = false; });
  }

  ['mouseenter', 'focusin'].forEach(function (e) { vit.addEventListener(e, function () { arret = true; }); });
  ['mouseleave', 'focusout'].forEach(function (e) { vit.addEventListener(e, function () { arret = false; }); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (l) { visible = l[l.length - 1].isIntersecting; }).observe(vit);
  }
  function demarrer() {
    setTimeout(function () { charger(sites[1]).catch(function () {}); }, 1500);
    setInterval(suivant, DUREE);
  }
  if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);
})();
