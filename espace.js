{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const horsAppli = ['connexion', 'inscription', 'oubli', 'email-acces', 'mot-de-passe', 'bienvenue'];

  // Navigation entre les écrans, par l'adresse (#accueil, #parcours…)
  const montre = () => {
    let id = location.hash.slice(1);
    if (!document.getElementById(id) || !document.getElementById(id).classList.contains('ecran')) id = 'connexion';
    $$('.ecran').forEach(e => e.classList.toggle('actif', e.id === id));
    document.body.classList.toggle('dedans', !horsAppli.includes(id));
    document.body.dataset.ecran = id;
    const onglet = ['lecon', 'quiz'].includes(id) ? 'parcours' : ['fiche', 'commande', 'achat-ok', 'agenda'].includes(id) ? 'catalogue' : id === 'essai' ? 'accueil' : ['abonnements', 'attestation', 'communaute'].includes(id) ? 'profil' : id;
    $$('[data-onglet]').forEach(a => a.dataset.onglet === onglet ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo(0, 0);
    fermePlan();
    fermeFeuille();
    fermePop();
    quitteLect();
  };
  addEventListener('hashchange', montre);

  // Formulaires de la maquette : on avance à l'écran suivant
  $$('form[data-va]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); location.hash = f.dataset.va; }));
  $('#f-oubli')?.addEventListener('submit', e => { e.preventDefault(); $('#o-msg').hidden = false; });

  // Bienvenue en 3 temps
  let pas = 0;
  $('#b-suite')?.addEventListener('click', () => {
    const etapes = $$('#bienvenue .etape');
    if (pas >= etapes.length - 1) { location.hash = 'accueil'; return; }
    pas++;
    etapes.forEach((e, i) => e.classList.toggle('actif', i === pas));
    $$('#bienvenue .points i').forEach((p, i) => p.classList.toggle('on', i === pas));
    if (pas === etapes.length - 1) $('#b-suite').textContent = 'Entrer dans mon espace';
  });

  // Compte à rebours jusqu'au 11 janvier 2027 à Paris
  const debut = new Date('2027-01-11T09:00:00+01:00');
  const deux = n => String(n).padStart(2, '0');
  const tic = () => {
    let ms = Math.max(0, debut - new Date());
    const j = Math.floor(ms / 864e5); ms -= j * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    $$('[data-j]').forEach(e => e.textContent = j);
    $$('[data-h]').forEach(e => e.textContent = deux(h));
    $$('[data-m]').forEach(e => e.textContent = deux(Math.floor(ms / 6e4)));
  };
  tic(); setInterval(tic, 30000);

  // Points d'or (maquette : le solde vit dans la page)
  let points = 240;
  const ajoute = n => {
    points += n;
    $$('#solde').forEach(e => e.textContent = points);
    $$('.points-chip').forEach(c => { c.lastChild.textContent = points; c.setAttribute('aria-label', points + ' points'); });
  };

  // Le chemin des leçons, façon Duolingo. pa : la partie s'ouvre à cette échéance (paiement en 3 fois)
  const jours = [
    { t: 'Partie 1', b: 'diagnostic', n: 'Diagnostic capillaire et démêlage', dit: 'Prends ton temps sur les pointes.', l: [
      ['fait', 'Lire le cuir chevelu'], ['fait', 'Les types de cheveux'], ['encours', 'Démêler sans casser'],
      ['coffre', 'Coffre bonus'], ['ferme', 'Choisir les soins'], ['ferme', 'Préparer avant la pose'],
      ['quiz', 'Quiz de la partie 1'], ['trophee', 'Badge Diagnostic']] },
    { t: 'Partie 2', b: 'extensions', n: 'Extensions brésiliennes', dit: 'Une mèche bien posée tient des semaines.', l: [
      ['ferme', 'Préparer la base'], ['ferme', 'Poser mèche après mèche'], ['coffre', 'Coffre bonus'],
      ['ferme', 'Finir proprement'], ['quiz', 'Quiz de la partie 2'], ['trophee', 'Badge Extensions']] },
    { t: 'Partie 3', b: 'prothese', n: 'Prothèse capillaire', pa: '22 janvier', l: [
      ['ferme', 'Adapter la prothèse'], ['ferme', 'Fixer pour que ça tienne'], ['coffre', 'Coffre bonus'],
      ['ferme', 'Rendre la pose invisible'], ['quiz', 'Quiz de la partie 3'], ['trophee', 'Badge Prothèse']] },
    { t: 'Partie 4', b: 'salon', n: 'Gestion du salon de coiffure', pa: '22 février', l: [
      ['ferme', 'Calculer un prix juste'], ['ferme', 'Tenir un agenda plein'], ['coffre', 'Coffre bonus'],
      ['ferme', 'Faire revenir tes clientes'], ['quiz', 'Quiz de la partie 4'], ['trophee', 'Badge Mon salon']] }
  ];
  const decal = [0, -58, -92, -58, 0, 58, 92, 58];
  const icone = { fait: 'i-coche', encours: 'i-play', ferme: 'i-cadenas', coffre: 'i-coffre', quiz: 'i-etoile', trophee: 'i-trophee' };
  const estLecon = t => ['fait', 'encours', 'ferme'].includes(t);
  const chemin = $('#chemin');
  if (chemin) {
    const coach = `<div class="coach" id="coach"><img src="img/merline-visage.jpg" alt="Merline"><div><p><b>Bonjour Awa.</b> Touche le rond qui brille pour reprendre. Chaque rond franchi te rapporte des points.</p><button class="lien" type="button" id="coach-plus">Comment ça marche ?</button></div><button class="x" type="button" id="coach-x" aria-label="Masquer ce conseil">✕</button></div>`;
    chemin.innerHTML = coach + jours.map((j, jn) => {
      const faits = j.l.filter(x => x[0] === 'fait').length;
      const perso = j.dit && !j.pa ? `<div class="perso ${jn % 2 ? 'g' : 'd'}" style="${jn % 2 ? 'left:0' : 'right:0'};top:${46 + 2 * 96 + 40}px"><span class="dit">${j.dit}</span><img src="img/merline-visage.jpg" alt=""></div>` : '';
      const mur = j.pa && jn === 2 ? `<div class="mur-pay"><svg><use href="#i-cadenas"/></svg><b>La suite s'ouvre avec ton prochain paiement</b><p>Tu as choisi de payer en 3 fois. La partie 3 s'ouvre le 22 janvier, la partie 4 le 22 février.</p><a class="btn btn-creme" href="#abonnements">Voir mes échéances</a></div>` : '';
      return `${mur}<section class="unite" aria-label="${j.t}">
        <header class="bandeau${j.pa ? ' verrou' : ''}"><div><span class="etq2">${j.t.toUpperCase()} · ${j.pa ? "S'OUVRE LE " + j.pa.toUpperCase() : faits + ' SUR ' + j.l.length}</span><h2>${j.n}</h2>${j.pa ? '' : `<span class="av"><i style="width:${faits / j.l.length * 100}%"></i></span>`}</div><button class="guide" type="button" data-guide="${jn}" aria-label="Ce que tu apprends dans la ${j.t.toLowerCase()}"><svg><use href="#${j.pa ? 'i-cadenas' : 'i-livre'}"/></svg></button></header>
        <div class="piste">${perso}${j.l.map(([type, nom], i) => {
          const cls = j.pa ? `${type === 'coffre' ? 'coffre' : type === 'trophee' ? 'trophee' : ''} ech` : type === 'coffre' ? 'coffre' : type === 'trophee' ? 'trophee' : type === 'quiz' ? '' : type;
          const ic = j.pa || (type !== 'fait' && type !== 'encours' && !(type === 'quiz' || type === 'coffre' || type === 'trophee')) ? 'i-cadenas' : icone[type];
          return `<button type="button" class="n ${cls}" style="--x:${decal[(i + (jn % 2) * 4) % decal.length]}px${type === 'encours' ? ';--p:44%' : ''}" data-j="${jn}" data-i="${i}" aria-label="${nom}" aria-haspopup="dialog" aria-expanded="false">${type === 'encours' ? '<span class="bulle">COMMENCER</span>' : ''}${type === 'trophee' ? `<img src="img/badges/${j.b}-gris.png" alt="">` : `<svg><use href="#${ic}"/></svg>`}</button>`;
        }).join('')}</div></section>`;
    }).join('');

    // Le conseil de Merline et le mode d'emploi
    $('#coach-x')?.addEventListener('click', () => $('#coach').remove());
    $('#coach-plus')?.addEventListener('click', e => ouvreFeuille('COMMENT ÇA MARCHE', 'Un geste après l\'autre', 'Tu avances un rond à la fois, dans l\'ordre. Une leçon finie te rapporte 10 points et ouvre le rond suivant. Les coffres cachent une vidéo bonus ou des points. Le quiz de la partie donne 30 points, puis le badge et 50 points. Si tu paies en plusieurs fois, chaque paiement ouvre la partie suivante.', ['Leçon +10', 'Quiz +30', 'Badge +50', 'Coffre : vidéo bonus'], 'Reprendre ma leçon', '#lecon', e.currentTarget));
    chemin.addEventListener('click', e => {
      const g = e.target.closest('[data-guide]');
      if (g) {
        const j = jours[+g.dataset.guide];
        ouvreFeuille(j.t.toUpperCase(), j.n, j.pa ? `Cette partie s'ouvre avec ton paiement du ${j.pa}. Tu peux aussi payer le reste maintenant pour tout ouvrir.` : 'Ce que tu apprends : ' + j.l.filter(x => estLecon(x[0])).map(x => x[1].toLowerCase()).join(', ') + '.', j.pa ? ['Reste à payer : à définir'] : [j.l.filter(x => estLecon(x[0])).length + ' leçons', '1 coffre', '1 quiz', '1 badge'], j.pa ? 'Voir mes échéances' : '', j.pa ? '#abonnements' : '', g);
        return;
      }
      const n = e.target.closest('.n'); if (n) ouvrePop(n);
    });
  }

  // La bulle sous un rond, comme dans Duolingo
  const pop = $('#pop'), parc = $('#parcours');
  let popDe = null;
  function fermePop() { if (!pop || pop.hidden) return; pop.hidden = true; popDe?.setAttribute('aria-expanded', 'false'); popDe = null; }
  function ouvrePop(n) {
    if (popDe === n) { fermePop(); return; }
    fermePop();
    const j = jours[+n.dataset.j], i = +n.dataset.i, [type, nom] = j.l[i];
    const lecons = j.l.filter(x => estLecon(x[0])), k = lecons.findIndex(x => x[1] === nom) + 1;
    let s, a = '', href = '', sombre = true;
    if (j.pa) { s = `Cette partie s'ouvre avec ton paiement du ${j.pa}.`; a = 'Voir mes échéances'; href = '#abonnements'; }
    else if (type === 'fait') { s = `Leçon ${k} sur ${lecons.length} · terminée, 10 points gagnés`; a = 'Revoir la leçon'; href = '#lecon'; sombre = false; }
    else if (type === 'encours') { s = `Leçon ${k} sur ${lecons.length} · 14 min · tu en es à 6:12`; a = 'Reprendre +10 points'; href = '#lecon'; sombre = false; }
    else if (type === 'ferme') s = `Leçon ${k} sur ${lecons.length}. Termine les ronds d'avant pour l'ouvrir.`;
    else if (type === 'coffre') s = 'Il s\'ouvre quand tu termines la leçon juste avant. Dedans : une vidéo bonus de Merline.';
    else if (type === 'quiz') { s = '3 questions sur les gestes de la partie. 30 points à gagner.'; if (+n.dataset.j === 0) { a = 'Voir un aperçu'; href = '#quiz'; } }
    else { s = 'Réussis le quiz pour gagner ce badge et 50 points. Il ouvre la partie suivante.'; a = 'Voir mes badges'; href = '#recompenses'; }
    pop.classList.toggle('sombre', sombre);
    const im = $('#pop-img'); im.hidden = type !== 'trophee'; if (type === 'trophee') im.src = `img/badges/${j.b}.png`;
    $('#pop-t').textContent = nom;
    $('#pop-s').textContent = s;
    const b = $('#pop-a');
    b.textContent = a || 'Pas encore ouvert';
    if (href) { b.setAttribute('href', href); b.removeAttribute('aria-disabled'); } else { b.removeAttribute('href'); b.setAttribute('aria-disabled', 'true'); }
    pop.hidden = false;
    const r = n.getBoundingClientRect(), pr = parc.getBoundingClientRect(), w = pop.offsetWidth;
    const cx = r.left + r.width / 2 - pr.left;
    const gauche = Math.min(Math.max(cx - w / 2, 4), pr.width - w - 4);
    pop.style.left = gauche + 'px';
    pop.style.top = (r.bottom - pr.top + 22) + 'px';
    pop.style.setProperty('--ax', (cx - gauche) + 'px');
    n.setAttribute('aria-expanded', 'true'); popDe = n;
    const pb = pop.getBoundingClientRect();
    if (pb.bottom > innerHeight - 100) scrollBy({ top: pb.bottom - innerHeight + 120, behavior: calme.matches ? 'auto' : 'smooth' });
  }
  pop?.addEventListener('click', e => { if (e.target.closest('a[href]')) fermePop(); });
  document.addEventListener('click', e => { if (popDe && !e.target.closest('.pop, .n')) fermePop(); });

  // Le bouton qui ramène à la leçon en cours
  const ici = $('#chemin .n.encours'), vm = $('#vers-moi');
  if (ici && vm && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      vm.hidden = en.isIntersecting || !$('#parcours').classList.contains('actif');
      vm.classList.toggle('bas', en.boundingClientRect.top > innerHeight / 2);
    }).observe(ici);
    vm.addEventListener('click', () => ici.scrollIntoView({ block: 'center', behavior: calme.matches ? 'auto' : 'smooth' }));
  }

  // La fiche (mode d'emploi, guide d'un jour)
  const feuille = $('#feuille');
  let retour = null;
  function fermeFeuille() { if (!feuille?.classList.contains('ouvert')) return; feuille.classList.remove('ouvert'); retour?.focus(); }
  const ouvreFeuille = (type, titre, texte, gains, action, cible, depuis) => {
    retour = depuis;
    $('#f-type').textContent = type;
    $('#f-titre').textContent = titre;
    $('#f-texte').textContent = texte;
    $('#f-gains').innerHTML = gains.map(g => `<span>${g}</span>`).join('');
    const a = $('#f-action');
    a.hidden = !action; a.textContent = action; if (cible) a.setAttribute('href', cible);
    feuille.classList.add('ouvert');
    $('#f-fermer').focus();
  };
  $('#f-fermer')?.addEventListener('click', fermeFeuille);
  $('#f-action')?.addEventListener('click', () => feuille.classList.remove('ouvert'));
  feuille?.addEventListener('click', e => { if (e.target === feuille) fermeFeuille(); });

  // Onglets de la leçon
  const onglets = $$('[role=tab]');
  const choisitOnglet = o => onglets.forEach(x => { const on = x === o; x.setAttribute('aria-selected', on); $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  onglets.forEach(o => o.addEventListener('click', () => choisitOnglet(o)));
  $$('[data-va-onglet]').forEach(b => b.addEventListener('click', () => { const o = $('#' + b.dataset.vaOnglet); choisitOnglet(o); o.scrollIntoView({ block: 'center', behavior: calme.matches ? 'auto' : 'smooth' }); }));

  // Le lecteur vidéo (maquette : le temps avance pour de faux)
  let quitteLect = () => {};
  const lect = $('#lect');
  if (lect) {
    const dur = 840; let cur = 372, lit = false, vit = 1, minuteur = null, cacheT = null, compte = null;
    const chap = [[0, 'Observer avant de toucher', 'img/merline-visage.jpg'], [130, 'Préparer la chevelure', 'img/salon.jpg'], [330, 'Le sens du démêlage', 'img/merline-travail.jpg'], [580, 'Les erreurs qui cassent le cheveu', 'img/geste.jpg'], [750, 'Ce que Merline vérifie à la fin', 'img/resultat.jpg']];
    const fin = i => i < chap.length - 1 ? chap[i + 1][0] : dur;
    const sousTitres = [['Avant de toucher, je regarde.', 'Le cuir chevelu me dit déjà beaucoup.'], ['Je sépare la chevelure en quatre.', 'Un peu d\'eau, un peu de soin.'], ['Je pars toujours des pointes, mèche par mèche.', 'Puis je remonte doucement vers les racines.'], ['Tirer fort, c\'est casser.', 'Un nœud se défait du bout des doigts.'], ['Je passe la main : plus rien n\'accroche.', 'C\'est là que la cliente le sent.']];
    const notes = [342];
    const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const piste = $('#piste-v');
    piste.innerHTML = chap.map((c, i) => `<span class="seg" style="flex:${fin(i) - c[0]}"><i></i></span>`).join('') + '<span class="tete"></span>';
    const segs = $$('.seg', piste);
    const chIdx = t => chap.reduce((k, c, i) => t >= c[0] ? i : k, 0);
    $('#chap-v').innerHTML = chap.map((c, i) => `<li><button type="button" data-t="${c[0]}"><span class="vig"><img src="${c[2]}" alt=""><span>${fmt(c[0])}</span></span><span><b>${i + 1}. ${c[1]}</b><small>${Math.round((fin(i) - c[0]) / 60)} min</small><span class="barre"><i></i></span></span></button></li>`).join('');
    $('#lv-ol').innerHTML = chap.map(c => `<li><button type="button" data-t="${c[0]}"><span class="t">${fmt(c[0])}</span><span>${c[1]}</span></button></li>`).join('');
    const pct = (t, i) => Math.min(100, Math.max(0, (t - chap[i][0]) / (fin(i) - chap[i][0]) * 100)) + '%';
    const dessineNotes = () => {
      $$('.mk', piste).forEach(m => m.remove());
      notes.forEach(t => { const m = document.createElement('span'); m.className = 'mk'; m.style.setProperty('--pos', t / dur * 100 + '%'); piste.append(m); });
      $('#nb-notes').textContent = notes.length;
    };
    const maj = () => {
      const k = chIdx(cur);
      segs.forEach((s, i) => s.style.setProperty('--p', pct(cur, i)));
      $('.tete', piste).style.setProperty('--pos', cur / dur * 100 + '%');
      $('#t-cur').textContent = fmt(cur);
      $$('[data-tc]').forEach(e => e.textContent = fmt(cur));
      $('#v-chap-t').textContent = `${k + 1} · ${chap[k][1]}`;
      piste.setAttribute('aria-valuenow', Math.round(cur)); piste.setAttribute('aria-valuetext', fmt(cur));
      const st = sousTitres[k]; $('#st').textContent = st[Math.floor((cur - chap[k][0]) / 6) % st.length];
      $$('#chap-v button').forEach((b, i) => { b.classList.toggle('on', i === k); $('.barre i', b).style.width = pct(cur, i); });
      $$('#lv-ol button').forEach((b, i) => b.classList.toggle('on', i === k));
      $('#prog-l').style.width = cur / dur * 100 + '%';
    };
    const montreCtrl = () => { lect.classList.remove('calme-v'); clearTimeout(cacheT); if (lit) cacheT = setTimeout(() => lect.classList.add('calme-v'), 2600); };
    const joue = on => {
      lit = on; lect.dataset.lit = on ? '1' : '0';
      const b = $('#b-play'); $('use', b).setAttribute('href', on ? '#i-pause' : '#i-play'); b.setAttribute('aria-label', on ? 'Mettre en pause' : 'Lire la vidéo');
      clearInterval(minuteur);
      if (on) {
        $('#reprise').hidden = true; $('#ensuite').hidden = true;
        minuteur = setInterval(() => { cur += .25 * vit; if (cur >= dur) { cur = dur; maj(); joue(false); finVideo(); return; } maj(); }, 250);
      }
      montreCtrl();
    };
    const va = t => { cur = Math.min(dur, Math.max(0, t)); maj(); montreCtrl(); };
    const saute = d => { va(cur + d); lect.classList.remove('sg', 'sd'); void lect.offsetWidth; lect.classList.add(d < 0 ? 'sg' : 'sd'); setTimeout(() => lect.classList.remove('sg', 'sd'), 550); };
    $('#b-play').addEventListener('click', () => joue(!lit));
    $$('[data-saut]', lect).forEach(b => b.addEventListener('click', () => saute(+b.dataset.saut)));
    const zoneLibre = e => !e.target.closest('button, a, .piste-v, .liste-v, .ensuite');
    lect.addEventListener('click', e => { if (!zoneLibre(e)) { montreCtrl(); return; } if (lect.classList.contains('calme-v') || !lit) montreCtrl(); else lect.classList.add('calme-v'); });
    lect.addEventListener('dblclick', e => { if (!zoneLibre(e)) return; const r = lect.getBoundingClientRect(); saute(e.clientX - r.left < r.width / 2 ? -10 : 10); });
    // La barre de lecture, découpée en chapitres
    const versT = x => { const r = piste.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)) * dur; };
    piste.addEventListener('pointerdown', e => { piste.setPointerCapture(e.pointerId); piste.classList.add('tire'); va(versT(e.clientX)); });
    piste.addEventListener('pointermove', e => { if (piste.classList.contains('tire')) va(versT(e.clientX)); });
    ['pointerup', 'pointercancel'].forEach(t => piste.addEventListener(t, () => piste.classList.remove('tire')));
    piste.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); saute(e.key === 'ArrowLeft' ? -5 : 5); } });
    // Vitesse, sous-titres, plein écran vertical
    const vits = [1, 1.25, 1.5, 2, .75];
    $('#b-vitesse').addEventListener('click', e => { vit = vits[(vits.indexOf(vit) + 1) % vits.length]; e.currentTarget.textContent = String(vit).replace('.', ',') + 'x'; });
    lect.dataset.cc = '1';
    $('#b-cc').addEventListener('click', e => { const on = lect.dataset.cc !== '1'; lect.dataset.cc = on ? '1' : '0'; e.currentTarget.setAttribute('aria-pressed', on); });
    const plein = on => { lect.classList.toggle('immersif', on); document.body.classList.toggle('plein-v', on); $('#b-immersif').setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Plein écran vertical'); montreCtrl(); };
    $('#b-immersif').addEventListener('click', () => plein(!lect.classList.contains('immersif')));
    $('.v-retour', lect).addEventListener('click', e => { if (lect.classList.contains('immersif')) { e.preventDefault(); plein(false); } });
    // Les chapitres : dans le lecteur et sous la vidéo
    const lv = $('#liste-v');
    $('#v-chap').addEventListener('click', () => { lv.hidden = !lv.hidden; });
    $('#lv-fermer').addEventListener('click', () => { lv.hidden = true; });
    lv.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { va(+b.dataset.t); lv.hidden = true; } });
    $('#chap-v').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; va(+b.dataset.t); joue(true); if (innerWidth > 960) lect.scrollIntoView({ block: 'nearest', behavior: calme.matches ? 'auto' : 'smooth' }); });
    // Reprendre où on s'est arrêtée
    $('#rep-debut').addEventListener('click', () => { va(0); $('#reprise').hidden = true; });
    // Notes posées au moment de la vidéo, visibles sur la barre
    $('#b-note-vite').addEventListener('click', () => { joue(false); choisitOnglet($('#o-notes')); $('#n-txt').focus(); });
    $('#b-note').addEventListener('click', () => {
      const t = $('#n-txt'); if (!t.value.trim()) return;
      const d = document.createElement('button'); d.type = 'button'; d.className = 'note-perso'; d.dataset.t = Math.floor(cur);
      const b = document.createElement('b'); b.textContent = fmt(cur);
      d.append(b, document.createTextNode(t.value.trim()));
      $('#notes-l').append(d); notes.push(Math.floor(cur)); dessineNotes();
      t.value = '';
    });
    $('#notes-l').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { va(+b.dataset.t); lect.scrollIntoView({ block: 'nearest' }); } });
    // Fin de la vidéo : la leçon suivante arrive
    const finVideo = () => {
      const ens = $('#ensuite'); ens.hidden = false; let n = 5; $('#ens-n').textContent = n;
      clearInterval(compte);
      compte = setInterval(() => { n--; $('#ens-n').textContent = n; if (n <= 0) { clearInterval(compte); ens.hidden = true; $('#b-terminer').click(); } }, 1000);
    };
    $('#ens-annuler').addEventListener('click', () => { clearInterval(compte); $('#ensuite').hidden = true; });
    $('#ens-go').addEventListener('click', () => { clearInterval(compte); $('#ensuite').hidden = true; $('#b-terminer').click(); });
    quitteLect = () => { if (lit) joue(false); clearInterval(compte); if (lect.classList.contains('immersif')) plein(false); lv.hidden = true; };
    dessineNotes(); maj();
  }

  // La fête : badge gagné
  const fete = $('#fete');
  const ouvreFete = (titre, texte, img = 'points') => {
    $('#fete-img').src = `img/badges/${img}.png`;
    $('#fete-t').innerHTML = titre;
    $('#fete-p').textContent = texte;
    const c = $('#confettis');
    c.innerHTML = calme.matches ? '' : Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * .12}s;transform:rotate(${i * 23}deg)"></i>`).join('');
    fete.classList.add('ouvert');
    $('#fete-ok').focus();
  };
  const fermeFete = () => fete.classList.remove('ouvert');
  $('#fete-fermer')?.addEventListener('click', () => { fermeFete(); location.hash = 'parcours'; });
  $('#fete-ok')?.addEventListener('click', fermeFete);
  addEventListener('keydown', e => { if (e.key === 'Escape') { fermeFete(); fermePlan(); fermeFeuille(); fermePop(); } });
  $('#b-terminer')?.addEventListener('click', e => { if (gratuit) { e.stopImmediatePropagation(); ouvreOffre('VIDÉO OFFERTE TERMINÉE', 'Bravo, tu as fini cette vidéo.', 'Il te reste 1 vidéo offerte. Débloque la formation pour voir les 12 autres leçons et gagner tes badges.', 'quiz'); return; } ajoute(10); ouvreFete('Leçon terminée, <span class="or">+10 points&nbsp;!</span>', 'Le coffre bonus de la partie 1 s\'ouvre : une vidéo de Merline sur les 3 erreurs du démêlage. Tu la retrouves dans Points et badges.'); });

  // Le quiz
  const qs = [
    { q: 'Avant de démêler, que fais-tu en premier ?', c: ['Je démêle des racines vers les pointes', 'J\'observe la chevelure et le cuir chevelu', 'Je mouille toute la tête à l\'eau froide'], b: 1, ok: 'Oui. On lit le cheveu avant de toucher au peigne.' },
    { q: 'Dans quel sens démêles-tu ?', c: ['Des pointes vers les racines', 'Des racines vers les pointes', 'Peu importe le sens'], b: 0, ok: 'Exact. On part des pointes, mèche par mèche.' },
    { q: 'Le peigne accroche un nœud. Que fais-tu ?', c: ['Je tire plus fort', 'Je coupe la mèche', 'Je reprends le nœud du bout des doigts'], b: 2, ok: 'Bien. On défait le nœud doucement, sans casser.' }
  ];
  let qi = 0, choisi = -1, valide = false;
  const qc = $('#q-choix'), qv = $('#q-valider'), qr = $('#q-retour');
  const dessineQ = () => {
    const q = qs[qi]; choisi = -1; valide = false;
    $('#q-num').textContent = `QUIZ DE LA PARTIE 1 · QUESTION ${qi + 1} SUR ${qs.length}`;
    $('#t-quiz').textContent = q.q;
    qc.innerHTML = q.c.map((c, i) => `<button type="button" aria-pressed="false" data-i="${i}"><span class="l">${'ABC'[i]}</span>${c}</button>`).join('');
    $$('#quiz .pas i').forEach((p, i) => p.classList.toggle('on', i <= qi));
    qr.className = 'retour-quiz'; qr.textContent = '';
    qv.disabled = true; qv.textContent = 'Valider';
  };
  qc?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || valide) return;
    choisi = +b.dataset.i;
    $$('button', qc).forEach(x => x.setAttribute('aria-pressed', x === b));
    qv.disabled = false;
  });
  qv?.addEventListener('click', () => {
    const q = qs[qi];
    if (!valide) {
      valide = true;
      const bon = choisi === q.b;
      $$('button', qc)[q.b].classList.add('bon');
      if (!bon) $$('button', qc)[choisi].classList.add('faux');
      qr.className = 'retour-quiz vu ' + (bon ? 'bon' : 'faux');
      qr.textContent = bon ? q.ok : 'Pas tout à fait. ' + q.ok;
      qv.textContent = qi < qs.length - 1 ? 'Question suivante' : 'Voir mon résultat';
      return;
    }
    if (qi < qs.length - 1) { qi++; dessineQ(); return; }
    qi = 0; dessineQ();
    ajoute(80);
    ouvreFete('Badge <span class="or">Diagnostic</span> gagné&nbsp;!', 'Quiz réussi : +30 points, et +50 avec le badge. La partie 2 s\'ouvre : les extensions brésiliennes.', 'diagnostic');
  });
  if (qc) dessineQ();

  // Messages
  $('#f-msg')?.addEventListener('submit', e => {
    e.preventDefault();
    const t = $('#m-txt'); if (!t.value.trim()) return;
    const d = document.createElement('div'); d.className = 'msg moi'; d.textContent = t.value.trim();
    const s = document.createElement('small'); s.textContent = 'Toi · à l\'instant'; d.append(s);
    $('#fil').append(d); t.value = '';
  });

  // Communauté : bravo
  $$('.post .reac button[aria-pressed]').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    b.textContent = b.textContent.replace(/\d+/, n => +n + (on ? 1 : -1));
  }));

  // Échanger des points contre un contenu bonus
  $('#echanges')?.addEventListener('click', e => {
    const b = e.target.closest('button[data-cout]'); if (!b) return;
    const cout = +b.dataset.cout, ligne = b.closest('.echange');
    let m = $('.manque', ligne);
    if (points < cout) {
      if (!m) { m = document.createElement('small'); m.className = 'manque sable'; m.style.display = 'block'; $('div', ligne).append(m); }
      m.textContent = `Il te manque ${cout - points} points. Termine une leçon ou un quiz pour en gagner.`;
      return;
    }
    m?.remove();
    ajoute(-cout);
    ligne.classList.add('ouvert');
    b.outerHTML = '<span class="etat r">Ouverte</span>';
    ouvreFete('Bonus <span class="or">débloqué&nbsp;!</span>', `« ${b.dataset.nom} » est dans ton espace. Il te reste ${points} points.`);
  });

  // Catalogue : filtres
  $$('#catalogue [data-f]').forEach(f => f.addEventListener('click', () => {
    $$('#catalogue [data-f]').forEach(x => x.setAttribute('aria-pressed', x === f));
    $$('#cat [data-t]').forEach(c => { c.hidden = f.dataset.f !== 'tout' && !c.dataset.t.split(' ').includes(f.dataset.f); });
  }));

  // Fiche d'une formation : en une fois ou en plusieurs fois
  const parties = ['Partie 1 : diagnostic de la couleur', 'Partie 2 : préparer le cheveu', 'Partie 3 : appliquer la couleur', 'Partie 4 : soins après coloration', 'Partie 5 : vendre la prestation'];
  const fm = $('#f-mode');
  const majMode = () => {
    if (!fm) return;
    const plus = $('#mo-plus').checked;
    const deux = fm.querySelector('[name=rythme][value=deux]').checked;
    const pas = deux ? 'toutes les 2 semaines' : 'chaque mois';
    const quand = ['Aujourd\'hui', deux ? 'Dans 2 semaines' : 'Dans 1 mois', deux ? 'Dans 4 semaines' : 'Dans 2 mois'];
    const ouvre = [[0, 1], [2, 3], [4]];
    $$('.rythme input', fm).forEach(r => r.disabled = !plus);
    $('#decoupe').hidden = !plus;
    $('#decoupe').innerHTML = quand.map((q, i) => `<div><span class="num">${i + 1}</span><span><b>${q}</b><small class="sable" style="display:block">Ouvre ${ouvre[i].map(p => parties[p].split(' : ')[0].toLowerCase()).join(' et ')}${i === 2 ? ', puis accès à vie' : ''}</small></span><span class="sable">à définir</span></div>`).join('');
    $('#r-mode').textContent = plus ? `En 3 fois, ${pas}` : 'En une fois · accès à vie';
    $('#r-suite').hidden = !plus;
    $('#r-suite-t').textContent = deux ? '2 paiements, à 2 et 4 semaines' : '2 paiements, à 1 et 2 mois';
    $('#r-acces').textContent = plus ? 'Parties 1 et 2 tout de suite, la suite à chaque paiement' : 'Tout le parcours, tout de suite';
  };
  fm?.addEventListener('change', majMode);
  majMode();

  // Payer le reste d'un échéancier
  $('#b-solder')?.addEventListener('click', () => { $('#solde-msg').hidden = false; });


  // Compte gratuit : une fenêtre qui pousse vers l'achat, au bon moment
  let gratuit = false, accueilli = false;
  const op = $('#offre-pop');
  const ouvreOffre = (etq, titre, texte, img) => {
    $('#op-etq').textContent = etq; $('#op-t').textContent = titre; $('#op-p').textContent = texte; $('#op-img').src = `img/badges/${img}.png`;
    op.classList.add('ouvert'); $('#op-go').focus();
  };
  const fermeOffre = () => op?.classList.remove('ouvert');
  $('#op-x')?.addEventListener('click', fermeOffre);
  $('#op-tard')?.addEventListener('click', fermeOffre);
  $('#op-go')?.addEventListener('click', fermeOffre);
  op?.addEventListener('click', e => { if (e.target === op) fermeOffre(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') fermeOffre(); });
  const surEcran = id => {
    if (id === 'essai') gratuit = true;
    if (['accueil', 'parcours'].includes(id)) gratuit = false;
    if (id === 'essai' && !accueilli) { accueilli = true; setTimeout(() => ouvreOffre('BIENVENUE À L\'ACADÉMIE', 'Tes 3 vidéos offertes sont prêtes.', 'Regarde-les tranquillement. Si tu veux aller plus loin, la formation complète t\'attend.', 'premier'), 900); }
  };
  addEventListener('hashchange', () => surEcran(location.hash.slice(1)));
  surEcran(location.hash.slice(1));

  // Plan des écrans de la maquette
  const pb = $('.plan-btn'), plan = $('#plan');
  function fermePlan() { plan?.classList.remove('ouvert'); pb?.setAttribute('aria-expanded', false); }
  pb?.addEventListener('click', () => { plan.classList.add('ouvert'); pb.setAttribute('aria-expanded', true); $('.plan .fermer').focus(); });
  $('.plan .fermer')?.addEventListener('click', fermePlan);
  plan?.addEventListener('click', e => { if (e.target === plan) fermePlan(); });

  montre();
}
