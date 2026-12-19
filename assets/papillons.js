/* =====================================================================
   LOCWEB : les papillons (demande de Nicolas, 2026-12-19).

   Quelques papillons se promenent sur la page, se posent sur les cartes
   et les titres, et s'enfuient quand la souris ou le doigt approche.

   - Ils passent DERRIERE les textes a l'oeil : fondus en « multiply »
     sur fond clair et en « screen » sur fond sombre, une lettre reste
     toujours intacte (voir .papillon dans style.css).
   - Ils ne captent aucun clic et n'existent pas pour les lecteurs
     d'ecran, ni pour Google.
   - Rien ne bouge si l'appareil demande moins d'animations, et tout
     s'arrete quand l'onglet est cache.
   ===================================================================== */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var AILE = '<path class="pa-aile" d="M15.4 15C11 4 3 2 1.6 6.5c-1 3.6 2.6 8.5 9.4 9.9-5 .7-7.6 4.2-5.7 8 2 3.8 8 1.4 10.1-6.4z"/><circle class="pa-point" cx="6" cy="9" r="1.7"/><circle class="pa-point" cx="8.6" cy="22.4" r="1.3"/>';
  var DESSIN = '<svg viewBox="0 0 32 30"><g class="pa-g">' + AILE + '</g><g transform="matrix(-1 0 0 1 32 0)"><g class="pa-g">' + AILE + '</g></g>'
    + '<path class="pa-corps" d="M16 11.5v10M16 11.5c-.5-2.5-1.8-4-3.4-5M16 11.5c.5-2.5 1.8-4 3.4-5"/></svg>';
  var PERCHOIRS = 'main h2, main .bt, .carte, .offre-c, .confiance, .co-choix, .carte-offre, .bloc-rouge, .maquette, .tuiles-inclus li, .en-bref';

  var L = window.innerWidth, H = window.innerHeight;
  var souris = { x: -999, y: -999, t: 0 };
  var hasard = function (a, b) { return a + Math.random() * (b - a); };

  function creer(i) {
    var el = document.createElement('div');
    el.className = 'papillon papillon-' + (i % 3 + 1);
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = DESSIN;
    var taille = hasard(22, L < 760 ? 30 : 40);
    el.style.width = taille + 'px';
    document.body.appendChild(el);
    // Ils arrivent par les bords, pas en plein milieu de la lecture.
    return {
      el: el, demi: taille / 2, x: i % 2 ? L + 30 : -30, y: hasard(.1, .9) * H,
      vx: 0, vy: 0, cap: i % 2 ? Math.PI : 0, rot: 0, allure: hasard(45, 80), phase: hasard(0, 9),
      perchoir: null, fin: 0, envie: performance.now() + hasard(4000, 14000)
    };
  }

  function choisirPerchoir(p) {
    var l = [].filter.call(document.querySelectorAll(PERCHOIRS), function (e) {
      var r = e.getBoundingClientRect();
      return r.width > 60 && r.top > 110 && r.top < H - 130 && r.left >= 0 && r.right <= L + 1;
    });
    if (!l.length) return;
    p.perchoir = { el: l[Math.floor(Math.random() * l.length)], u: hasard(.08, .92) };
    p.fin = 0;
  }

  function avancer(p, dt, t) {
    var dx = p.x - souris.x, dy = p.y - souris.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var peur = t - souris.t < 1500 && d < 170;
    var ax, ay, limite = p.allure;

    if (peur) {
      // Fuite : droit a l'oppose, avec un peu de panique.
      var f = (1 - d / 170) * 2600 + 500;
      ax = dx / d * f + hasard(-500, 500); ay = dy / d * f + hasard(-500, 500);
      limite = 460;
      p.perchoir = null; p.envie = t + hasard(5000, 14000);
      p.el.classList.remove('pose');
    } else if (p.perchoir) {
      var r = p.perchoir.el.getBoundingClientRect();
      var cx = r.left + r.width * p.perchoir.u, cy = r.top - p.demi * .35;
      if (cy < 80 || cy > H - 60) { p.perchoir = null; p.el.classList.remove('pose'); p.envie = t + hasard(3000, 9000); return; }
      var ex = cx - p.x, ey = cy - p.y, e = Math.sqrt(ex * ex + ey * ey);
      if (p.fin || e < 5) {
        if (!p.fin) { p.fin = t + hasard(4000, 9000); p.el.classList.add('pose'); }
        p.x = cx; p.y = cy; p.vx = p.vy = 0; p.rot += (p.demi % 1 - .5) * .02 - p.rot * .08;
        if (t > p.fin) { p.perchoir = null; p.el.classList.remove('pose'); p.vy = -60; p.envie = t + hasard(7000, 18000); }
        return;
      }
      var v = Math.min(p.allure * 1.3, e * 2.2 + 12);
      ax = (ex / e * v - p.vx) * 5; ay = (ey / e * v - p.vy) * 5 + Math.sin(t / 130 + p.phase) * 60 * Math.min(1, e / 80);
      limite = p.allure * 1.5;
    } else {
      // Promenade : un cap qui derive, un vol qui ondule.
      p.cap += hasard(-1, 1) * dt * 5;
      if (p.x < 30) p.cap += Math.sin(0 - p.cap) * dt * 4;
      if (p.x > L - 30) p.cap += Math.sin(Math.PI - p.cap) * dt * 4;
      if (p.y < 110) p.cap += Math.sin(Math.PI / 2 - p.cap) * dt * 4;
      if (p.y > H - 60) p.cap += Math.sin(-Math.PI / 2 - p.cap) * dt * 4;
      ax = (Math.cos(p.cap) * p.allure - p.vx) * 2.5;
      ay = (Math.sin(p.cap) * p.allure - p.vy) * 2.5 + Math.sin(t / 170 + p.phase) * 170;
      if (t > p.envie) { choisirPerchoir(p); p.envie = t + 8000; }
    }

    p.vx += ax * dt; p.vy += ay * dt;
    var vit = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    // Apres une fuite, il ralentit en douceur.
    if (vit > limite) { var k = limite + (vit - limite) * Math.exp(-3 * dt); p.vx *= k / vit; p.vy *= k / vit; }
    p.x = Math.max(-60, Math.min(L + 60, p.x + p.vx * dt));
    p.y = Math.max(-60, Math.min(H + 60, p.y + p.vy * dt));
    if (peur) p.cap = Math.atan2(p.vy, p.vx);
    if (vit > 15) {
      var ecart = Math.atan2(p.vy, p.vx) + Math.PI / 2 - p.rot;
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
      p.rot += ecart * Math.min(1, dt * 6);
    }
    p.el.classList.toggle('fuite', vit > 190);
  }

  function lancer() {
    var liste = [], n = L < 760 ? 4 : 8, avant = 0, i;
    for (i = 0; i < n; i++) liste.push(creer(i));
    var bouge = function (e) { souris.x = e.clientX; souris.y = e.clientY; souris.t = performance.now(); };
    window.addEventListener('pointermove', bouge, { passive: true });
    window.addEventListener('pointerdown', bouge, { passive: true });
    window.addEventListener('resize', function () { L = window.innerWidth; H = window.innerHeight; }, { passive: true });
    requestAnimationFrame(function pas(t) {
      // Onglet cache : requestAnimationFrame s'arrete tout seul.
      var dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t;
      liste.forEach(function (p) {
        avancer(p, dt, t);
        p.el.style.transform = 'translate3d(' + (p.x - p.demi).toFixed(1) + 'px,' + (p.y - p.demi).toFixed(1) + 'px,0) rotate(' + p.rot.toFixed(3) + 'rad)';
      });
      requestAnimationFrame(pas);
    });
  }

  // Apres le chargement complet : la page s'affiche aussi vite qu'avant.
  var demarrer = function () { setTimeout(lancer, 900); };
  if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);
})();
