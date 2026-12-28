/* =====================================================================
   LOCWEB : le site du client defile dans le telephone, en haut de
   l'accueil, au rythme ou le visiteur fait defiler la page. Il remonte
   quand on remonte. Sans JavaScript, ou si le visiteur a demande a
   reduire les animations, on voit simplement le haut du site.
   ===================================================================== */
(function () {
  'use strict';
  var image = document.querySelector('[data-defile]');
  if (!image || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cadre = image.parentNode, prevu = false;

  function poser() {
    prevu = false;
    var r = cadre.getBoundingClientRect(), h = window.innerHeight;
    if (r.bottom < -50 || r.top > h + 50) return;
    /* Le depart : la ou se trouve le telephone quand on arrive sur la
       page, ou son entree a l'ecran s'il est plus bas (sur telephone). */
    var depart = Math.min(r.top + window.scrollY, h * .55);
    var p = Math.max(0, Math.min(1, (depart - r.top) / (depart + r.height * .3)));
    var course = image.offsetHeight - cadre.clientHeight;
    image.style.transform = 'translate3d(0,' + (-p * course).toFixed(1) + 'px,0)';
  }
  function demander() { if (!prevu) { prevu = true; requestAnimationFrame(poser); } }
  window.addEventListener('scroll', demander, { passive: true });
  window.addEventListener('resize', demander);
  if (image.complete) demander(); else image.addEventListener('load', demander);
})();
