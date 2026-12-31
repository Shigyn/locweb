/* =====================================================================
   LOCWEB : le fil rouge (2026-12-31, a la place des papillons).

   Une ligne rouge se dessine le long de la page a mesure qu'on descend,
   avec le repere du logo au bout, comme un trajet sur une carte. Elle
   passe dans les marges, change de cote dans le vide entre deux
   sections, et arrive sur le bloc de contact.

   - Elle ne passe jamais sur un texte et ne capte aucun clic.
   - Elle n'est pas dans le HTML : ni Google ni les lecteurs d'ecran ne
     la voient, et rien ne se decale a son arrivee.
   - Rien ne tourne quand on ne defile pas, et rien du tout si
     l'appareil demande moins d'animations.
   ===================================================================== */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hote = document.querySelector('main');
  if (!hote) return;

  var NS = 'http://www.w3.org/2000/svg', svg, repere, troncons = [], fin = 0, haut = 0, y = null, enCours = false, avant = 0, dernierX = 0, penche = 0;

  function chemin(d) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    return p;
  }
  function droit(x, y0, y1) {
    if (y1 - y0 < 1) return;
    var l = y1 - y0;
    troncons.push({ y0: y0, y1: y1, l: l, p: chemin('M' + x + ' ' + y0 + 'V' + y1), etat: -1, lire: function (v) { return [v - y0, x]; } });
  }
  function traverse(x0, y0, x1, y1) {
    var m = (y0 + y1) / 2, p = chemin('M' + x0 + ' ' + y0 + 'C' + x0 + ' ' + m + ' ' + x1 + ' ' + m + ' ' + x1 + ' ' + y1);
    var l = p.getTotalLength(), t = [], i;
    for (i = 0; i <= 80; i++) { var q = p.getPointAtLength(l * i / 80); t.push([q.y, l * i / 80, q.x]); }
    troncons.push({ y0: y0, y1: y1, l: l, p: p, etat: -1, lire: function (v) {
      for (var k = 1; k < t.length; k++) if (t[k][0] >= v) {
        var a = t[k - 1], b = t[k], u = (v - a[0]) / (b[0] - a[0] || 1);
        return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      }
      return [l, x1];
    } });
  }

  /* Le trajet : calcule sur la mise en page reelle. */
  function tracer() {
    var L = hote.clientWidth, origine = hote.getBoundingClientRect().top;
    haut = origine + window.scrollY;
    var enveloppe = hote.querySelector('.enveloppe');
    if (!enveloppe) return false;
    var e = enveloppe.getBoundingClientRect(), marge = e.left + parseFloat(getComputedStyle(enveloppe).paddingLeft);
    if (marge < 14) return false;
    var x = [Math.round(marge / 2), Math.round(L - marge / 2)], cote = 0, ici = Math.round(window.innerHeight * .24);
    svg.textContent = ''; troncons = [];
    svg.style.height = hote.offsetHeight + 'px';

    var blocs = [].filter.call(hote.children, function (b) { return b.offsetHeight > 120 && getComputedStyle(b).position !== 'fixed' && b !== svg && b !== repere; });
    var arrivee = null, derniere = ici;
    for (var i = 1; i < blocs.length; i++) {
      var bord = blocs[i].getBoundingClientRect().top - origine;
      var dessus = parseFloat(getComputedStyle(blocs[i - 1]).paddingBottom), dessous = parseFloat(getComputedStyle(blocs[i]).paddingTop);
      if (blocs[i].classList.contains('appel')) { arrivee = blocs[i]; }
      else if (dessus + dessous < 110 || bord - derniere < 420) continue;
      var y0 = Math.round(bord - dessus * .8), y1 = Math.round(bord + dessous * .8);
      if (y0 <= ici) continue;
      if (arrivee) {
        // Le bout du trajet : pose au milieu, sur le bloc de contact.
        y1 = Math.round((arrivee.querySelector('.appel-in') || arrivee).getBoundingClientRect().top - origine);
        droit(x[cote], ici, y0); traverse(x[cote], y0, Math.round(L / 2), y1);
        ici = y1; break;
      }
      droit(x[cote], ici, y0); traverse(x[cote], y0, x[1 - cote], y1);
      cote = 1 - cote; ici = y1; derniere = bord;
    }
    if (!arrivee) { var bas = hote.offsetHeight - 60; droit(x[cote], ici, bas); ici = bas; }
    fin = ici;
    return troncons.length > 0;
  }

  function cible() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight), s = window.scrollY;
    return Math.max(troncons[0].y0 + 2, Math.min(fin, s - haut + window.innerHeight * (.56 + .36 * Math.min(1, s / max))));
  }

  function peindre(dt) {
    var px = 0;
    troncons.forEach(function (t) {
      var etat = y >= t.y1 ? t.l : 0;
      if (y > t.y0 && y < t.y1) { var r = t.lire(y); etat = r[0]; px = r[1]; }
      else if (y >= t.y1) px = t.lire(t.y1)[1];
      if (etat === t.etat) return;
      t.etat = etat;
      t.p.style.visibility = etat ? 'visible' : 'hidden';
      t.p.style.strokeDasharray = t.l + ' ' + (t.l + 10);
      t.p.style.strokeDashoffset = t.l - etat;
    });
    // Il se penche dans le sens ou il part.
    var v = dt ? (px - dernierX) / dt : 0;
    penche += (Math.max(-26, Math.min(26, -v / 40)) - penche) * Math.min(1, (dt || 1) * 9);
    dernierX = px;
    repere.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + penche.toFixed(1) + 'deg)';
    repere.classList.toggle('arrive', y > fin - 2);
  }

  function pas(t) {
    var dt = Math.min(.25, (t - avant) / 1000 || .016), c = cible();
    avant = t;
    // Un grand saut (lien du menu, touche Fin) : il ne court pas toute la page.
    var loin = window.innerHeight * 1.2;
    if (Math.abs(c - y) > loin) y = c + (y > c ? loin : -loin);
    y += (c - y) * (1 - Math.exp(-8 * dt));
    if (Math.abs(c - y) < .4) y = c;
    peindre(dt);
    if (y !== c || Math.abs(penche) > .2) requestAnimationFrame(pas);
    else enCours = false;
  }
  function reveiller() {
    if (enCours || !troncons.length) return;
    enCours = true; avant = performance.now();
    requestAnimationFrame(pas);
  }

  function refaire() {
    var ok = tracer();
    svg.style.display = repere.style.display = ok ? '' : 'none';
    if (!ok) { troncons = []; return; }
    if (y === null) y = troncons[0].y0 + 2;
    y = Math.min(y, fin);
    peindre(0);
    reveiller();
  }

  function lancer() {
    hote.classList.add('fil-hote');
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fil');
    svg.setAttribute('aria-hidden', 'true');
    repere = document.createElement('div');
    repere.className = 'fil-repere';
    repere.setAttribute('aria-hidden', 'true');
    repere.innerHTML = '<svg viewBox="0 0 26 34"><path fill="currentColor" d="M13 0A13 13 0 0 0 0 13C0 21.6 8.6 28.6 13 34 17.4 28.6 26 21.6 26 13A13 13 0 0 0 13 0z"/><circle class="fil-oeil" cx="13" cy="13" r="5.2"/></svg>';
    hote.appendChild(svg); hote.appendChild(repere);
    refaire();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaire);
    window.addEventListener('scroll', reveiller, { passive: true });
    // Une question ouverte, une image chargee : la page change, le trajet aussi.
    var attente, taille = '';
    new ResizeObserver(function () {
      var n = hote.clientWidth + 'x' + hote.offsetHeight;
      if (n === taille) return;
      taille = n; clearTimeout(attente); attente = setTimeout(refaire, 120);
    }).observe(hote);
  }

  // Apres le chargement complet : la page s'affiche aussi vite qu'avant.
  var demarrer = function () { setTimeout(lancer, 300); };
  if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);
})();
