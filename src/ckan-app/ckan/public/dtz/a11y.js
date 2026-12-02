/*! Dataizen a11y.js : barre de préférences d'accessibilité commune (portail, catalogue CKAN,
 * admin Payload). Source de référence : dataizen-portal/public/a11y.js ; les copies du catalogue
 * et de l'admin sont synchronisées par scripts/sync-a11y.sh. Licence MIT.
 *
 * Ce n'est PAS un « overlay » de mise en conformité : il ne corrige rien à la place du code
 * source (étiquettes, alternatives, structure restent à traiter à la source et par l'audit RGAA).
 * Il offre au visiteur des préférences d'affichage persistées, homogènes sur les trois surfaces :
 *   - taille du texte, contraste renforcé, espacement du texte (RGAA 10.12), police lisible,
 *     réduction des animations, liens soulignés, focus très visible ;
 *   - un lien d'évitement « Aller au contenu » s'il manque ;
 *   - pour les éditeurs (attribut data-axe), une vérification automatique de la page avec
 *     axe-core, chargé à la demande et servi par nous.
 *
 * Attributs de la balise <script> :
 *   data-domain : domaine du cookie de préférences (défaut : 3 derniers labels du nom d'hôte
 *                 s'il en a 4 ou plus, pour partager les réglages entre portail, admin et catalogue)
 *   data-axe    : URL d'axe-core (affiche le bouton de vérification) ; data-axe-locale : URL de la
 *                 traduction axe (JSON)
 *   data-position : "gauche" (défaut) ou "droite"
 */
(function () {
  'use strict';
  if (window.__dtzA11y) return;
  window.__dtzA11y = true;

  var script = document.currentScript || document.querySelector('script[src*="a11y.js"]');
  var attr = function (n) { return script && script.getAttribute(n); };
  var COOKIE = 'dtz_a11y';
  var TAILLES = [100, 112.5, 125, 150, 175];

  // ---------- textes ----------
  var DICT = {
    fr: {
      bouton: 'Accessibilité', titre: "Préférences d'accessibilité", fermer: 'Fermer',
      taille: 'Taille du texte', reduire: 'Réduire le texte', agrandir: 'Agrandir le texte',
      contraste: 'Contraste renforcé', espacement: 'Espacement du texte', police: 'Police lisible',
      animations: 'Réduire les animations', liens: 'Souligner les liens', focus: 'Focus très visible',
      reinit: 'Réinitialiser', skip: 'Aller au contenu',
      note: 'Réglages enregistrés sur cet appareil (cookie de préférence), communs au portail, au catalogue et au back-office.',
      verifier: "Vérifier l'accessibilité de la page", verif_cours: 'Vérification en cours…',
      verif_ok: 'Aucune erreur détectée automatiquement. Les contrôles automatiques ne couvrent qu’une partie du RGAA : une vérification manuelle reste nécessaire.',
      verif_ko: '{n} problème(s) détecté(s) sur {e} élément(s)', montrer: 'Montrer', echec: 'Vérification impossible.',
      impact: { critical: 'critique', serious: 'grave', moderate: 'modéré', minor: 'mineur' },
    },
    en: {
      bouton: 'Accessibility', titre: 'Accessibility preferences', fermer: 'Close',
      taille: 'Text size', reduire: 'Smaller text', agrandir: 'Larger text',
      contraste: 'Higher contrast', espacement: 'Text spacing', police: 'Readable font',
      animations: 'Reduce motion', liens: 'Underline links', focus: 'Highly visible focus',
      reinit: 'Reset', skip: 'Skip to content',
      note: 'Settings saved on this device (preference cookie), shared by the portal, the catalogue and the back office.',
      verifier: 'Check this page for accessibility', verif_cours: 'Checking…',
      verif_ok: 'No issue detected automatically. Automated checks only cover part of the guidelines: a manual review is still needed.',
      verif_ko: '{n} issue(s) found on {e} element(s)', montrer: 'Show', echec: 'Check failed.',
      impact: { critical: 'critical', serious: 'serious', moderate: 'moderate', minor: 'minor' },
    },
    pt: {
      bouton: 'Acessibilidade', titre: 'Preferências de acessibilidade', fermer: 'Fechar',
      taille: 'Tamanho do texto', reduire: 'Diminuir o texto', agrandir: 'Aumentar o texto',
      contraste: 'Contraste reforçado', espacement: 'Espaçamento do texto', police: 'Tipo de letra legível',
      animations: 'Reduzir animações', liens: 'Sublinhar ligações', focus: 'Foco muito visível',
      reinit: 'Repor', skip: 'Ir para o conteúdo',
      note: 'Definições guardadas neste dispositivo (cookie de preferência), comuns ao portal, ao catálogo e ao back-office.',
      verifier: 'Verificar a acessibilidade da página', verif_cours: 'A verificar…',
      verif_ok: 'Nenhum problema detetado automaticamente. As verificações automáticas cobrem apenas parte das regras: é necessária uma revisão manual.',
      verif_ko: '{n} problema(s) em {e} elemento(s)', montrer: 'Mostrar', echec: 'Verificação impossível.',
      impact: { critical: 'crítico', serious: 'grave', moderate: 'moderado', minor: 'menor' },
    },
    da: {
      bouton: 'Tilgængelighed', titre: 'Tilgængelighedsindstillinger', fermer: 'Luk',
      taille: 'Tekststørrelse', reduire: 'Mindre tekst', agrandir: 'Større tekst',
      contraste: 'Højere kontrast', espacement: 'Tekstafstand', police: 'Letlæselig skrift',
      animations: 'Reducér animationer', liens: 'Understreg links', focus: 'Tydeligt fokus',
      reinit: 'Nulstil', skip: 'Gå til indhold',
      note: 'Indstillinger gemt på denne enhed (præference-cookie), fælles for portal, katalog og back office.',
      verifier: 'Kontrollér sidens tilgængelighed', verif_cours: 'Kontrollerer…',
      verif_ok: 'Ingen fejl fundet automatisk. Automatiske kontroller dækker kun en del af reglerne: manuel gennemgang er stadig nødvendig.',
      verif_ko: '{n} problem(er) på {e} element(er)', montrer: 'Vis', echec: 'Kontrol mislykkedes.',
      impact: { critical: 'kritisk', serious: 'alvorlig', moderate: 'moderat', minor: 'mindre' },
    },
  };
  var lang = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
  var T = DICT[lang] || DICT.fr;

  // ---------- préférences (cookie partagé entre sous-domaines) ----------
  var OPTIONS = ['contraste', 'espacement', 'police', 'animations', 'liens', 'focus'];
  function domaine() {
    var d = attr('data-domain');
    if (d) return d;
    var h = location.hostname;
    if (/^[\d.]+$/.test(h) || h.indexOf('.') < 0) return '';
    var p = h.split('.');
    return p.length >= 4 ? p.slice(-3).join('.') : '';
  }
  function lire() {
    var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)'));
    var p = { taille: 0 };
    if (!m) return p;
    decodeURIComponent(m[1]).split(',').forEach(function (k) {
      if (/^t\d$/.test(k)) p.taille = Math.min(TAILLES.length - 1, +k.slice(1));
      else if (OPTIONS.indexOf(k) >= 0) p[k] = true;
    });
    return p;
  }
  function ecrire(p) {
    var v = (p.taille ? ['t' + p.taille] : []).concat(OPTIONS.filter(function (k) { return p[k]; }));
    var d = domaine();
    var c = COOKIE + '=' + encodeURIComponent(v.join(',')) + '; path=/; SameSite=Lax; max-age=' +
      (v.length ? 31536000 : 0) + (d ? '; domain=' + d : '') + (location.protocol === 'https:' ? '; Secure' : '');
    document.cookie = c;
  }

  // ---------- styles ----------
  var CSS = [
    // barre
    '#dtz-a11y{position:fixed;bottom:16px;' + (attr('data-position') === 'droite' ? 'right' : 'left') + ':16px;z-index:2147483000;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#111}',
    '#dtz-a11y *{box-sizing:border-box;letter-spacing:normal;word-spacing:normal}',
    '#dtz-a11y-btn{display:flex;align-items:center;gap:6px;border:2px solid #fff;border-radius:999px;background:#1d3a5f;color:#fff;padding:8px 12px;cursor:pointer;font:600 14px/1 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)}',
    '#dtz-a11y-btn:hover{background:#0f2440}',
    '#dtz-a11y-btn:focus-visible,#dtz-a11y-panel :focus-visible{outline:3px solid #ffbf47;outline-offset:2px}',
    '#dtz-a11y-btn svg{width:20px;height:20px;flex:none}',
    '@media (max-width:640px){#dtz-a11y-btn{padding:9px}#dtz-a11y-btn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}',
    '#dtz-a11y-panel{position:absolute;bottom:52px;' + (attr('data-position') === 'droite' ? 'right' : 'left') + ':0;width:320px;max-width:calc(100vw - 32px);max-height:calc(100vh - 90px);overflow:auto;background:#fff;color:#111;border:1px solid #888;border-radius:10px;padding:14px 16px;box-shadow:0 6px 24px rgba(0,0,0,.25)}',
    '#dtz-a11y-panel[hidden]{display:none}',
    '#dtz-a11y-panel h2{font:700 16px/1.3 system-ui,sans-serif;margin:0 0 10px;color:#111}',
    '#dtz-a11y-panel .dtz-a11y-ligne{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0}',
    '#dtz-a11y-panel label{display:flex;align-items:center;gap:8px;cursor:pointer;margin:5px 0;color:#111;font:14px/1.4 system-ui,sans-serif}',
    '#dtz-a11y-panel input[type=checkbox]{width:18px;height:18px;accent-color:#1d3a5f;margin:0}',
    '#dtz-a11y-panel button{font:600 13px/1 system-ui,sans-serif;border:1px solid #1d3a5f;background:#fff;color:#1d3a5f;border-radius:6px;padding:7px 10px;cursor:pointer}',
    '#dtz-a11y-panel button:hover{background:#1d3a5f;color:#fff}',
    '#dtz-a11y-panel .dtz-a11y-taille button{min-width:40px}',
    '#dtz-a11y-panel .dtz-a11y-note{font-size:12px;color:#444;margin:10px 0 0}',
    '#dtz-a11y-panel .dtz-a11y-fermer{position:absolute;top:8px;right:8px;border:none;font-size:20px;line-height:1;padding:4px 8px}',
    '#dtz-a11y-res{margin-top:10px;font-size:13px}',
    '#dtz-a11y-res ul{list-style:none;margin:6px 0 0;padding:0}',
    '#dtz-a11y-res li{border-top:1px solid #ddd;padding:6px 0}',
    '#dtz-a11y-res .dtz-a11y-imp{display:inline-block;font-size:11px;font-weight:700;border-radius:4px;padding:1px 5px;margin-right:4px;color:#fff;background:#6b7280}',
    '#dtz-a11y-res .dtz-a11y-imp-critical,#dtz-a11y-res .dtz-a11y-imp-serious{background:#b91c1c}',
    '#dtz-a11y-res .dtz-a11y-imp-moderate{background:#b45309}',
    '#dtz-a11y-res a{color:#1d3a5f}',
    '.dtz-a11y-repere{outline:4px solid #e11d48!important;outline-offset:2px!important}',
    '.dtz-a11y-skip{position:absolute;left:-9999px;top:0;z-index:2147483001;background:#1d3a5f;color:#fff;padding:10px 14px;font:600 15px system-ui,sans-serif}',
    '.dtz-a11y-skip:focus{left:8px;top:8px}',
    // préférences (classes posées sur <html>)
    'html.dtz-a11y-contraste{filter:contrast(1.35)}',
    'html.dtz-a11y-contraste body{color:#000}',
    'html.dtz-a11y-espacement :is(p,li,dd,dt,td,th,label,blockquote,figcaption,a,span):not(#dtz-a11y *){line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}',
    'html.dtz-a11y-espacement p:not(#dtz-a11y *){margin-bottom:2em!important}',
    'html.dtz-a11y-police body,html.dtz-a11y-police body :not(code):not(pre):not(kbd):not(samp):not(svg *):not([class*=icon]):not([class*=fr-icon]):not(#dtz-a11y *){font-family:Verdana,"Atkinson Hyperlegible",Tahoma,"DejaVu Sans",sans-serif!important}',
    'html.dtz-a11y-animations *,html.dtz-a11y-animations *::before,html.dtz-a11y-animations *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}',
    'html.dtz-a11y-liens a:not(#dtz-a11y *){text-decoration:underline!important;text-underline-offset:2px}',
    'html.dtz-a11y-focus :focus-visible{outline:3px solid #ffbf47!important;outline-offset:2px!important;box-shadow:0 0 0 6px #0b0c0c!important}',
  ].join('\n');

  // ---------- application ----------
  var prefs = lire();
  function appliquer() {
    var h = document.documentElement;
    OPTIONS.forEach(function (k) { h.classList.toggle('dtz-a11y-' + k, !!prefs[k]); });
    h.style.fontSize = prefs.taille ? TAILLES[prefs.taille] + '%' : '';
    if (window.__dtzA11yCb) window.__dtzA11yCb(prefs);
  }
  var style = document.createElement('style');
  style.id = 'dtz-a11y-css';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
  appliquer(); // tôt, pour limiter le clignotement

  function el(tag, props, enfants) {
    var e = document.createElement(tag);
    for (var k in props || {}) {
      if (k === 'text') e.textContent = props[k];
      else if (k === 'on') for (var ev in props.on) e.addEventListener(ev, props.on[ev]);
      else e.setAttribute(k, props[k]);
    }
    (enfants || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function lienEvitement() {
    // Un lien d'évitement existe déjà (portail, CKAN) : on ne double pas.
    var premier = document.querySelector('body a[href^="#"]');
    if (premier && /contenu|content|conteúdo|indhold|main/i.test(premier.getAttribute('href') + premier.textContent)) return;
    var main = document.querySelector('main, [role=main]');
    if (!main) return;
    if (!main.id) main.id = 'dtz-contenu';
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    document.body.insertBefore(el('a', { class: 'dtz-a11y-skip', href: '#' + main.id, text: T.skip }), document.body.firstChild);
  }

  function construire() {
    if (document.getElementById('dtz-a11y')) return;
    lienEvitement();
    var icone = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><circle cx="12" cy="4" r="2"/><path d="M20.5 7.5c-2.6.7-5.4 1-8.5 1s-5.9-.3-8.5-1l-.5 2c2 .5 4.1.9 6.3 1.1V13l-2 8h2.2l1.8-6.5h1.4L14.5 21h2.2l-2-8v-2.4c2.2-.2 4.3-.6 6.3-1.1z"/></svg>';
    var btn = el('button', { id: 'dtz-a11y-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'dtz-a11y-panel' });
    btn.innerHTML = icone;
    btn.appendChild(el('span', { text: T.bouton }));

    var panel = el('div', { id: 'dtz-a11y-panel', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'dtz-a11y-titre', hidden: '' });
    var valTaille = el('span', { 'aria-live': 'polite' });
    function majTaille() { valTaille.textContent = TAILLES[prefs.taille] + ' %'; }
    function changer(k, v) { prefs[k] = v; ecrire(prefs); appliquer(); }
    var cases = {};
    var options = OPTIONS.map(function (k) {
      var c = el('input', { type: 'checkbox', on: { change: function () { changer(k, this.checked); } } });
      c.checked = !!prefs[k];
      cases[k] = c;
      return el('label', {}, [c, el('span', { text: T[k] })]);
    });
    var res = el('div', { id: 'dtz-a11y-res', 'aria-live': 'polite' });
    var axeUrl = attr('data-axe');

    panel.appendChild(el('h2', { id: 'dtz-a11y-titre', text: T.titre }));
    panel.appendChild(el('button', { type: 'button', class: 'dtz-a11y-fermer', 'aria-label': T.fermer, text: '×', on: { click: function () { ouvrir(false); } } }));
    panel.appendChild(el('div', { class: 'dtz-a11y-ligne dtz-a11y-taille', role: 'group', 'aria-label': T.taille }, [
      el('span', { text: T.taille }),
      el('span', {}, [
        el('button', { type: 'button', 'aria-label': T.reduire, text: 'A−', on: { click: function () { if (prefs.taille > 0) { changer('taille', prefs.taille - 1); majTaille(); } } } }),
        document.createTextNode(' '), valTaille, document.createTextNode(' '),
        el('button', { type: 'button', 'aria-label': T.agrandir, text: 'A+', on: { click: function () { if (prefs.taille < TAILLES.length - 1) { changer('taille', prefs.taille + 1); majTaille(); } } } }),
      ]),
    ]));
    options.forEach(function (o) { panel.appendChild(o); });
    panel.appendChild(el('div', { class: 'dtz-a11y-ligne' }, [
      el('button', { type: 'button', text: T.reinit, on: { click: function () {
        prefs = { taille: 0 }; ecrire(prefs); appliquer(); majTaille();
        OPTIONS.forEach(function (k) { cases[k].checked = false; });
      } } }),
    ]));
    if (axeUrl) {
      panel.appendChild(el('div', { class: 'dtz-a11y-ligne' }, [
        el('button', { type: 'button', text: T.verifier, on: { click: function () { verifier(axeUrl, res); } } }),
      ]));
      panel.appendChild(res);
    }
    panel.appendChild(el('p', { class: 'dtz-a11y-note', text: T.note }));
    majTaille();

    function ouvrir(o) {
      panel.hidden = !o;
      btn.setAttribute('aria-expanded', String(o));
      if (o) panel.querySelector('input,button:not(.dtz-a11y-fermer)').focus();
      else btn.focus();
    }
    btn.addEventListener('click', function () { ouvrir(panel.hidden); });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); ouvrir(false); } });

    document.body.appendChild(el('div', { id: 'dtz-a11y', lang: lang }, [panel, btn]));
  }

  // ---------- vérification axe-core (éditeurs) ----------
  function charger(url) {
    return new Promise(function (ok, ko) {
      if (window.axe) return ok();
      var s = document.createElement('script');
      s.src = url; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    });
  }
  function verifier(url, res) {
    res.textContent = T.verif_cours;
    var loc = attr('data-axe-locale');
    charger(url).then(function () {
      return loc && lang !== 'en'
        ? fetch(loc).then(function (r) { return r.ok ? r.json() : null; }).then(function (l) { if (l) window.axe.configure({ locale: l }); }).catch(function () {})
        : null;
    }).then(function () {
      return window.axe.run({ exclude: [['#dtz-a11y'], ['.dtz-a11y-skip']] },
        { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
    }).then(function (r) {
      res.textContent = '';
      var v = r.violations;
      if (!v.length) { res.appendChild(el('p', { text: T.verif_ok })); return; }
      var ordre = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      var rang = function (x) { return x.impact in ordre ? ordre[x.impact] : 9; };
      v.sort(function (a, b) { return rang(a) - rang(b); });
      var nbEl = v.reduce(function (s, x) { return s + x.nodes.length; }, 0);
      res.appendChild(el('p', { text: T.verif_ko.replace('{n}', v.length).replace('{e}', nbEl) }));
      var ul = el('ul');
      v.forEach(function (x) {
        var li = el('li', {}, [
          el('span', { class: 'dtz-a11y-imp dtz-a11y-imp-' + x.impact, text: T.impact[x.impact] || x.impact }),
          el('strong', { text: x.help }),
          el('span', { text: ' (' + x.nodes.length + ') ' }),
        ]);
        var i = 0;
        li.appendChild(el('button', { type: 'button', text: T.montrer, on: { click: function () {
          var n = x.nodes[i % x.nodes.length]; i++;
          var cible = document.querySelector(n.target[0]);
          document.querySelectorAll('.dtz-a11y-repere').forEach(function (e) { e.classList.remove('dtz-a11y-repere'); });
          if (cible) { cible.classList.add('dtz-a11y-repere'); cible.scrollIntoView({ block: 'center' }); }
        } } }));
        li.appendChild(document.createTextNode(' '));
        li.appendChild(el('a', { href: x.helpUrl, target: '_blank', rel: 'noopener', text: x.id }));
        ul.appendChild(li);
      });
      res.appendChild(ul);
    }).catch(function () { res.textContent = T.echec; });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', construire);
  else construire();
  // Applications monopage (admin Payload) : le body peut être remplacé, on reconstruit au besoin.
  // Idem si l'hydratation React retire nos nœuds du body.
  var obs = new MutationObserver(function () {
    if (document.body && !document.getElementById('dtz-a11y')) { construire(); surveiller(); }
  });
  function surveiller() {
    obs.disconnect();
    obs.observe(document.documentElement, { childList: true });
    if (document.body) obs.observe(document.body, { childList: true });
  }
  surveiller();
})();
