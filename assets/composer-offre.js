/* =====================================================================
   LOCWEB — « Composer mon offre », version appli.

   Une etape par ecran, barre de progression, avance automatique quand
   on touche une carte (sauf si la carte ouvre une option), total anime
   dans le « panier » du bas, ecran de fin. Sans JavaScript, toutes les
   etapes restent visibles et le formulaire marche quand meme.

   Les prix sont dans les attributs data-une / data-mois : ce script
   additionne, il ne connait aucun tarif.

   L'envoi ecrit dans la table `leads` (besoin « Composer mon offre »).
   ===================================================================== */
(function () {
  'use strict';

  var app = document.getElementById('co-app');
  var form = document.getElementById('composer-offre');
  if (!app || !form) return;
  var config = window.LOCWEB_CONFIG || {};
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, d) { return (d || form).querySelector(s); };
  var euros = function (n) { return Math.round(n).toLocaleString('fr-FR') + ' €'; };
  var valeur = function (nom) { var c = $('input[name="' + nom + '"]:checked'); return c ? c.value : ''; };

  app.classList.add('co-js');
  var etapes = [].slice.call(form.querySelectorAll('.co-etape'));

  /* ---------- le calcul ---------- */
  function calculer() {
    var site = valeur('site');
    var lignes = [], noms = [], une = 0, mois = 0;
    var prixDe = function (c) {
      return [+c.dataset.une ? euros(+c.dataset.une) : '', +c.dataset.mois ? euros(+c.dataset.mois) + '/mois' : ''].filter(Boolean).join(' puis ');
    };
    var ajouter = function (c, libelle) {
      une += +c.dataset.une; mois += +c.dataset.mois;
      lignes.push([libelle || c.dataset.libelle, prixDe(c)]);
      noms.push(c.dataset.libelle);
    };

    var cSite = $('input[name="site"]:checked');
    if (site === 'mesure') { lignes.push(['Projet sur mesure', 'sur devis']); noms.push('Projet sur mesure'); }
    else if (cSite && +cSite.dataset.une) ajouter(cSite);

    var commande = $('input[name="commande"]');
    commande.closest('.co-option').hidden = site !== 'restaurant';
    if (site === 'restaurant' && commande.checked) ajouter(commande);

    var cFiche = $('input[name="fiche"]:checked');
    if (cFiche && +cFiche.dataset.une) ajouter(cFiche, cFiche.value === 'gestion' ? 'Fiche Google : création et gestion' : 'Fiche Google : création');
    if (cFiche && +cFiche.dataset.une) noms[noms.length - 1] = 'Fiche Google';

    var imp = $('input[name="impression"]');
    if (imp.checked) ajouter(imp);

    // Le ticket de la derniere etape
    var ul = document.getElementById('co-lignes');
    ul.innerHTML = '';
    if (!lignes.length) {
      var vide = document.createElement('li'); vide.className = 'co-vide';
      vide.textContent = 'Rien de sélectionné pour l’instant.'; ul.appendChild(vide);
    }
    lignes.forEach(function (l) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = l[0];
      var b = document.createElement('b'); b.textContent = l[1];
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    // Un projet sur mesure n'a pas de prix : on le dit a cote du reste.
    var devis = site === 'mesure';
    var texteUne = devis ? (une ? euros(une) + ' + devis' : 'Sur devis') : null;
    document.getElementById('co-une').textContent = texteUne || euros(une);
    document.getElementById('co-mois').textContent = euros(mois);

    // Le panier du bas, avec les chiffres qui defilent
    animer(document.getElementById('co-mini-une'), une, texteUne);
    animer(document.getElementById('co-mini-mois'), mois, null);
    document.getElementById('co-mini-quoi').textContent = noms.length ? noms.join(' · ') : 'Votre total s’affiche ici';

    return { lignes: lignes, une: une, mois: mois };
  }

  var valeurs = new WeakMap();
  function animer(el, cible, texteFixe) {
    if (texteFixe) { el.textContent = texteFixe; valeurs.set(el, 0); return; }
    var depart = valeurs.has(el) ? valeurs.get(el) : 0;
    valeurs.set(el, cible);
    if (calme || depart === cible) { el.textContent = euros(cible); return; }
    el.classList.remove('co-pop'); void el.offsetWidth; el.classList.add('co-pop');
    var t0 = performance.now(), duree = 450;
    (function pas(t) {
      var k = Math.min(1, (t - t0) / duree), q = 1 - Math.pow(1 - k, 3);
      el.textContent = euros(depart + (cible - depart) * q);
      if (k < 1) requestAnimationFrame(pas);
    })(t0);
  }

  /* ---------- les etapes ---------- */
  function active() { return etapes.filter(function (e) { return e.classList.contains('co-active'); })[0]; }

  function montrer(i, versLaGauche) {
    var liste = etapes;
    var n = Math.max(0, Math.min(i, liste.length - 1));
    etapes.forEach(function (e) { e.classList.remove('co-active', 'co-depuis-gauche'); });
    var e = liste[n];
    e.classList.add('co-active');
    if (versLaGauche) e.classList.add('co-depuis-gauche');
    e.querySelector('[data-retour]').hidden = n === 0;
    document.getElementById('co-etape-n').textContent = 'Étape ' + (n + 1);
    document.getElementById('co-etape-total').textContent = liste.length;
    document.getElementById('co-barre').style.width = Math.round((n + 1) / liste.length * 100) + '%';
    var haut = app.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > haut) window.scrollTo({ top: haut, behavior: calme ? 'auto' : 'smooth' });
    var titre = e.querySelector('legend');
    titre.setAttribute('tabindex', '-1');
    titre.focus({ preventScroll: true });
  }
  function suivante() {
    var e = active(), radio = e.querySelector('input[type="radio"]');
    // Rien n'est coche d'avance : on demande un choix avant d'avancer.
    if (radio && !valeur(radio.name)) {
      e.querySelector('.co-alerte').textContent = 'Touchez une des propositions pour continuer.';
      return;
    }
    montrer(etapes.indexOf(e) + 1);
  }
  function precedente() { montrer(etapes.indexOf(active()) - 1, true); }

  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-suivant]')) { e.preventDefault(); suivante(); }
    if (e.target.closest('[data-retour]')) { e.preventDefault(); precedente(); }
  });

  /* Toucher une carte suffit : on passe a la suite, comme dans une
     appli. Sauf si la carte ouvre une option (restaurant) ou se coche
     (impression) : le client a encore quelque chose a faire ici. */
  var minuteur = null;
  form.addEventListener('change', function (e) {
    calculer();
    var t = e.target;
    var alerte = active().querySelector('.co-alerte');
    if (alerte) alerte.textContent = '';
    if (t.type !== 'radio' || t.hasAttribute('data-reste')) return;
    clearTimeout(minuteur);
    minuteur = setTimeout(suivante, calme ? 0 : 420);
  });

  /* Toucher la carte deja choisie (le choix par defaut) doit aussi
     faire avancer : sinon le client tape et rien ne se passe. */
  form.addEventListener('click', function (e) {
    var carte = e.target.closest('.co-carte');
    if (!carte) return;
    var r = carte.querySelector('input[type="radio"]');
    if (r && r.checked && !r.hasAttribute('data-reste') && e.target === r) {
      clearTimeout(minuteur);
      minuteur = setTimeout(suivante, calme ? 0 : 300);
    }
  });

  /* Le detail s'ouvre pour toute la rangee : on compare, et aucune
     carte ne reste vide a cote d'une voisine depliee. */
  form.querySelectorAll('.co-pourquoi').forEach(function (d) {
    d.addEventListener('toggle', function () {
      var haut = d.parentNode.offsetTop;
      d.closest('.co-grille').querySelectorAll('.co-pourquoi').forEach(function (v) {
        if (v !== d && v.parentNode.offsetTop === haut) v.open = d.open;
      });
    });
  });

  calculer();
  /* #fiche, #site... dans l'adresse ouvre directement cette etape :
     utile pour envoyer un lien qui va droit au sujet (ex. #fiche a un
     client qui n'a besoin que de sa fiche Google). */
  var cible = location.hash.slice(1);
  var depart = etapes.map(function (e) { return e.dataset.etape; }).indexOf(cible);
  montrer(depart > 0 ? depart : 0);

  /* ---------- l'envoi ---------- */
  var etat = document.getElementById('co-etat');
  var dire = function (t, type) { etat.textContent = t; etat.setAttribute('data-etat', type || ''); };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    if (d.get('site_web')) { fin(); return; }

    var nom = String(d.get('nom') || '').trim();
    var tel = String(d.get('telephone') || '').trim();
    if (!nom || tel.replace(/\D/g, '').length < 9) {
      dire('Indiquez votre nom et votre téléphone pour recevoir le devis.', 'erreur');
      (nom ? form.telephone : form.nom).focus();
      return;
    }

    var r = calculer();
    var texte = [
      'COMPOSER MON OFFRE',
      'Entreprise : ' + (d.get('entreprise') || '—') + ' · ' + (d.get('metier') || '—'),
      'Site actuel : ' + d.get('existant'),
      d.get('email') ? 'E-mail : ' + d.get('email') : '',
      '',
      r.lignes.map(function (l) { return '• ' + l[0] + ' — ' + l[1]; }).join('\n'),
      '',
      'Une fois : ' + euros(r.une) + ' · Par mois : ' + euros(r.mois),
      d.get('message') ? '\nMessage : ' + d.get('message') : '',
    ].filter(function (x) { return x !== ''; }).join('\n');

    var bouton = $('.co-envoyer');
    bouton.disabled = true;
    dire('Envoi en cours…');

    fetch(config.supabaseUrl + '/rest/v1/leads', {
      method: 'POST',
      headers: { apikey: config.supabaseAnonKey, Authorization: 'Bearer ' + config.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ client_id: config.clientId, nom: nom, telephone: tel, ville: String(d.get('ville') || '').trim() || null, besoin: 'Composer mon offre', message: texte })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        if (window.gtag) window.gtag('event', 'envoi_formulaire', { formulaire: 'composer_offre' });
        fin();
      })
      .catch(function () { dire('L’envoi n’a pas fonctionné. Appelez-nous directement au 07 45 53 14 34.', 'erreur'); })
      .then(function () { bouton.disabled = false; });
  });

  /* L'ecran de fin, avec une pluie de confettis aux couleurs du site. */
  function fin() {
    etapes.forEach(function (e) { e.hidden = true; });
    app.querySelector('.co-progres').hidden = true;
    var merci = document.getElementById('co-merci');
    merci.hidden = false;
    merci.focus();
    if (!calme) confettis(merci);
  }

  function confettis(hote) {
    var c = document.createElement('canvas');
    c.className = 'co-confettis';
    hote.appendChild(c);
    var ctx = c.getContext('2d'), w = c.width = hote.offsetWidth, h = c.height = hote.offsetHeight + 120;
    var couleurs = ['#D42419', '#FF3B30', '#1D1D1F', '#FFB4AE', '#FF8A80'];
    var p = [];
    for (var i = 0; i < 90; i++) p.push({ x: w / 2, y: h * .35, vx: (Math.random() - .5) * 11, vy: -Math.random() * 10 - 4, r: Math.random() * 6 + 3, c: couleurs[i % couleurs.length], a: Math.random() * 6 });
    var t0 = performance.now();
    (function pas(t) {
      ctx.clearRect(0, 0, w, h);
      p.forEach(function (q) {
        q.vy += .32; q.x += q.vx; q.y += q.vy; q.a += .15;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
        ctx.fillStyle = q.c; ctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); ctx.restore();
      });
      if (t - t0 < 2600) requestAnimationFrame(pas); else c.remove();
    })(t0);
  }
})();
