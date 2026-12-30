{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copie = o => JSON.parse(JSON.stringify(o));
  const fin = n => n.endsWith('.') ? n : n + '.';
  const ic = id => `<svg><use href="#${id}"/></svg>`;

  // ===== Message de confirmation, avec annulation possible
  let tTimer = null, tAnnule = null;
  const toast = (texte, annule) => {
    $('#toast-t').textContent = texte;
    tAnnule = annule || null;
    $('#toast-a').hidden = !annule;
    $('#toast').classList.add('vu');
    clearTimeout(tTimer);
    tTimer = setTimeout(() => $('#toast').classList.remove('vu'), annule ? 6000 : 3200);
  };
  $('#toast-a').addEventListener('click', () => { tAnnule?.(); tAnnule = null; $('#toast').classList.remove('vu'); });

  // ===== Navigation par l'adresse
  const ecransEnfants = { programme: 'formations', 'lecon-edit': 'formations', 'quiz-edit': 'formations', eleve: 'eleves' };
  const montre = () => {
    let id = location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (!el || !el.classList.contains('ecran')) id = 'connexion';
    $$('.ecran').forEach(e => e.classList.toggle('actif', e.id === id));
    document.body.classList.toggle('dedans', id !== 'connexion');
    const onglet = ecransEnfants[id] || id;
    $$('[data-onglet]').forEach(a => a.dataset.onglet === onglet ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.body.classList.remove('menu-ouvert');
    $('#b-menu')?.setAttribute('aria-expanded', 'false');
    $('#plan').classList.remove('ouvert');
    scrollTo(0, 0);
  };
  addEventListener('hashchange', montre);

  $('#f-connexion').addEventListener('submit', e => { e.preventDefault(); location.hash = 'tableau'; });

  // Menu sur téléphone
  $('#b-menu').addEventListener('click', () => {
    const o = document.body.classList.toggle('menu-ouvert');
    $('#b-menu').setAttribute('aria-expanded', o);
  });
  $('#voile-m').addEventListener('click', () => document.body.classList.remove('menu-ouvert'));

  // Plan des écrans
  const planBtn = $('.plan-btn');
  planBtn.addEventListener('click', () => { $('#plan').classList.add('ouvert'); planBtn.setAttribute('aria-expanded', 'true'); });
  $('#plan .fermer').addEventListener('click', () => { $('#plan').classList.remove('ouvert'); planBtn.setAttribute('aria-expanded', 'false'); });
  $('#plan').addEventListener('click', e => { if (e.target.id === 'plan' || e.target.closest('a')) $('#plan').classList.remove('ouvert'); });

  // ===== Boutons génériques : message, fenêtre, aller à un écran
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toast]:not(form)');
    if (t) toast(t.dataset.toast);
    const o = e.target.closest('[data-ouvre]');
    if (o) ouvreFen(o.dataset.ouvre);
    const v = e.target.closest('[data-va]');
    if (v) location.hash = v.dataset.va;
    if (e.target.closest('[data-ferme]')) fermeFen();
    if (e.target.classList.contains('fen')) fermeFen();
  });
  let fenOuverte = null;
  function ouvreFen(id) {
    fermeFen();
    fenOuverte = document.getElementById(id);
    if (!fenOuverte) return;
    fenOuverte.classList.add('ouvert');
    fenOuverte.querySelector('input,select,textarea,button')?.focus();
  }
  function fermeFen() { fenOuverte?.classList.remove('ouvert'); fenOuverte = null; }
  addEventListener('keydown', e => { if (e.key === 'Escape') { fermeFen(); $('#plan').classList.remove('ouvert'); document.body.classList.remove('menu-ouvert'); } });
  $$('.fen form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (f.dataset.toast) toast(f.dataset.toast);
    fermeFen();
    setTimeout(() => f.reset(), 0);
  }));

  // Onglets
  $$('[data-onglets]').forEach(bar => bar.addEventListener('click', e => {
    const b = e.target.closest('[role=tab]'); if (!b) return;
    $$('[role=tab]', bar).forEach(x => {
      const on = x === b;
      x.setAttribute('aria-selected', on);
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }));

  // Groupes de filtres
  const filtre = (id, rendu) => {
    const g = document.getElementById(id); if (!g) return;
    g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
      rendu(b.dataset.f);
    });
  };

  // ===== Vue d'ensemble : barres et avancement (chiffres d'exemple)
  const semaines = [['2 nov.', 9, 2], ['9 nov.', 11, 3], ['16 nov.', 8, 1], ['23 nov.', 13, 3], ['30 nov.', 12, 2], ['7 déc.', 14, 4], ['14 déc.', 15, 3], ['21 déc.', 17, 2]];
  const max = Math.max(...semaines.map(s => s[1]));
  $('#barres').innerHTML = semaines.map(([d, g, a]) => `<div><b>${g}</b><span style="display:flex;gap:3px;align-items:end;height:130px"><i style="flex:1;height:${g / max * 100}%"></i><i class="g" style="flex:1;height:${a / max * 100}%"></i></span><small>${d}</small></div>`).join('');
  const avance = [['Partie 1 finie', 41], ['Partie 2 finie', 22], ['Partie 3 finie', 11], ['Partie 4 finie, attestation', 9]];
  $('#avancement').innerHTML = avance.map(([n, v]) => `<div class="l"><div><span>${n}</span><b>${v} sur 58</b></div><div class="piste-b"><i style="width:${v / 58 * 100}%"></i></div></div>`).join('');

  $('#cherche-g').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    $('#cherche-e').value = e.target.value;
    location.hash = 'eleves';
    rendEleves();
  });

  // ===== Les formations
  const formations = [
    { n: 'Les bases de la coiffure afro', img: 'merline-travail', e: 'pub', type: 'ligne', p: 4, l: 14, el: 58, info: '3 vidéos offertes' },
    { n: 'Coloration sur cheveux afro', img: 'resultat', e: 'pub', type: 'ligne', p: 5, l: 19, el: 14, info: '3 vidéos offertes' },
    { n: 'Locks : création et entretien', img: 'geste', e: 'pub', type: 'ligne', p: 4, l: 15, el: 9, info: '2 leçons sans vidéo', alerte: true },
    { n: 'Coiffures de mariée', img: 'merline-portrait', e: 'br', type: 'ligne', p: 3, l: 8, el: 0, info: 'Pas encore visible' },
    { n: 'Formation intensive de janvier', img: 'salon', e: 'pub', type: 'salle', p: 4, l: 0, el: 7, info: '7 places sur 12', salle: true }
  ];
  const rendForms = (f = 'tout') => {
    const liste = formations.filter(x => f === 'tout' || (f === 'salle' ? x.type === 'salle' : x.e === f && x.type !== 'salle'));
    $('#forms').innerHTML = liste.map(x => `<article class="fc">
      <div class="ph"><img src="img/${x.img}.jpg" alt=""><span class="etat ${x.salle ? 'v' : x.e}">${x.salle ? 'En salle' : x.e === 'pub' ? 'Publiée' : 'Brouillon'}</span></div>
      <div class="in"><h3>${esc(x.n)}</h3>
        <div class="chif">${x.salle ? '<span><b>4</b> jours</span><span>11 au 14 janv.</span>' : `<span><b>${x.p}</b> parties</span><span><b>${x.l}</b> leçons</span>`}<span><b>${x.el}</b> élèves</span></div>
        <small class="${x.alerte ? '' : 'sable'}" style="${x.alerte ? 'color:var(--alerte);font-weight:700' : ''}">${esc(x.info)}</small>
        <div class="act">${x.salle ? '<a class="btn btn-ligne" href="#sessions">Gérer la session</a>' : '<a class="btn btn-creme" href="#programme">Construire</a><a class="btn btn-ligne" href="espace.html#fiche">Voir</a>'}</div>
      </div></article>`).join('') + (f === 'tout' ? `<button class="fc nouvelle" type="button" data-ouvre="fen-form">${ic('i-plus')}<b>Nouvelle formation</b><small class="sable">En ligne ou en salle</small></button>` : '');
  };
  rendForms();
  filtre('filtres-f', rendForms);

  // ===== Le constructeur du parcours (même découpage que le chemin de l'élève)
  const badgeNom = { diagnostic: 'Diagnostic', extensions: 'Extensions', prothese: 'Prothèse', salon: 'Mon salon', coiffure: 'Nouveau badge' };
  let parties = [
    { n: 'Diagnostic capillaire et démêlage', b: 'diagnostic', ech: 1, it: [
      { t: 'lecon', n: 'Lire le cuir chevelu', d: 9, v: 1 }, { t: 'lecon', n: 'Les types de cheveux', d: 11, v: 1 }, { t: 'lecon', n: 'Démêler sans casser', d: 14, v: 1 },
      { t: 'coffre', n: 'Coffre bonus', c: 'Vidéo « Les 3 erreurs du démêlage »' }, { t: 'lecon', n: 'Choisir les soins', d: 10, v: 1 }, { t: 'lecon', n: 'Préparer avant la pose', d: 8, v: 1 },
      { t: 'quiz', n: 'Quiz de la partie 1', q: 3 }] },
    { n: 'Extensions brésiliennes', b: 'extensions', ech: 1, it: [
      { t: 'lecon', n: 'Préparer la base', d: 12, v: 1 }, { t: 'lecon', n: 'Poser mèche après mèche', d: 15, v: 1 }, { t: 'coffre', n: 'Coffre bonus', c: '+40 points' },
      { t: 'lecon', n: 'Finir proprement', d: 9, v: 1 }, { t: 'quiz', n: 'Quiz de la partie 2', q: 3 }] },
    { n: 'Prothèse capillaire', b: 'prothese', ech: 2, it: [
      { t: 'lecon', n: 'Adapter la prothèse', d: 11, v: 1 }, { t: 'lecon', n: 'Fixer pour que ça tienne', d: 13, v: 1 }, { t: 'coffre', n: 'Coffre bonus', c: 'Vidéo « Une prothèse en 20 minutes »' },
      { t: 'lecon', n: 'Rendre la pose invisible', d: 10, v: 1 }, { t: 'quiz', n: 'Quiz de la partie 3', q: 3 }] },
    { n: 'Gestion du salon de coiffure', b: 'salon', ech: 3, it: [
      { t: 'lecon', n: 'Calculer un prix juste', d: 9, v: 1 }, { t: 'lecon', n: 'Tenir un agenda plein', d: 8, v: 1 }, { t: 'coffre', n: 'Coffre bonus', c: 'Vide pour l\'instant' },
      { t: 'lecon', n: 'Faire revenir tes clientes', d: 10, v: 1 }, { t: 'quiz', n: 'Quiz de la partie 4', q: 3 }] }
  ];
  let publie = copie(parties);
  let modifie = false;
  const nbEch = () => +($('#p-nb')?.value || 3);
  const offertes = () => +($('#g-nb')?.value ?? 3);
  const icType = { lecon: 'i-play', coffre: 'i-coffre', quiz: 'i-etoile' };

  const marque = m => {
    modifie = m;
    $('#sauve').classList.toggle('modif', m);
    $('#sauve-t').textContent = m ? 'Modifications pas encore publiées. Les élèves voient encore l\'ancienne version.' : 'Tout est publié. Les élèves voient cette version.';
    $('#b-publier').disabled = !m;
    $('#b-annuler').hidden = !m;
  };
  const changement = () => { marque(true); rendProg(); };

  function rendProg() {
    let rang = 0;
    const nOff = offertes();
    const tot = { l: 0, c: 0, q: 0, d: 0 };
    $('#parties').innerHTML = parties.map((p, pi) => {
      const lecons = p.it.filter(x => x.t === 'lecon');
      let k = 0;
      const lignes = p.it.map((x, i) => {
        let meta = '';
        if (x.t === 'lecon') {
          k++; rang++; tot.l++; tot.d += x.d || 0;
          const off = rang <= nOff;
          meta = `Leçon ${k} sur ${lecons.length} · ${x.v ? x.d + ' min' : ''} ${x.v ? '' : '<span class="tag manque">Vidéo à ajouter</span>'} ${off ? '<span class="tag">Offerte</span>' : ''} · +10 points`;
        } else if (x.t === 'coffre') { tot.c++; meta = esc(x.c || 'Contenu à choisir'); }
        else { tot.q++; meta = `${x.q} questions · +30 points`; }
        const premier = pi === 0 && i === 0, dernier = pi === parties.length - 1 && i === p.it.length - 1;
        return `<li class="item ${x.t}" draggable="true" data-p="${pi}" data-i="${i}">
          <span class="poi" aria-hidden="true">${ic('i-poignee')}</span>
          <span class="ty">${ic(icType[x.t])}</span>
          <span class="tx"><button type="button" data-ouvrir="${pi}-${i}">${esc(x.n)}</button><small>${meta}</small></span>
          <span class="ac">
            <button class="mini" type="button" data-bouge="${pi}-${i}--1" aria-label="Monter ${esc(x.n)}" ${premier ? 'disabled' : ''}>${ic('i-haut')}</button>
            <button class="mini" type="button" data-bouge="${pi}-${i}-1" aria-label="Descendre ${esc(x.n)}" ${dernier ? 'disabled' : ''}>${ic('i-bas')}</button>
            <button class="mini" type="button" data-suppr="${pi}-${i}" aria-label="Retirer ${esc(x.n)}">${ic('i-corbeille')}</button>
          </span></li>`;
      }).join('');
      const opts = Array.from({ length: nbEch() }, (_, n) => `<option value="${n + 1}" ${p.ech === n + 1 ? 'selected' : ''}>l'échéance ${n + 1}</option>`).join('');
      return `<section class="partie" aria-label="Partie ${pi + 1}">
        <header>
          <img class="med" src="img/badges/${p.b}.png" alt="">
          <div class="nom-p"><span class="etq">PARTIE ${pi + 1}</span><label class="cache" for="np-${pi}" style="position:absolute;left:-9999px">Nom de la partie ${pi + 1}</label><input id="np-${pi}" data-nom="${pi}" value="${esc(p.n)}">
            <div class="meta-p"><span>${lecons.length} leçons</span><span>·</span><label for="ech-${pi}">S'ouvre avec</label><select id="ech-${pi}" data-ech="${pi}">${opts}</select></div></div>
          <div class="ac" style="display:flex;gap:4px">
            <button class="mini" type="button" data-bougep="${pi}--1" aria-label="Monter la partie ${pi + 1}" ${pi === 0 ? 'disabled' : ''}>${ic('i-haut')}</button>
            <button class="mini" type="button" data-bougep="${pi}-1" aria-label="Descendre la partie ${pi + 1}" ${pi === parties.length - 1 ? 'disabled' : ''}>${ic('i-bas')}</button>
            <button class="mini" type="button" data-supprp="${pi}" aria-label="Retirer la partie ${pi + 1}" ${parties.length < 2 ? 'disabled' : ''}>${ic('i-corbeille')}</button>
          </div>
        </header>
        <ul class="items" data-liste="${pi}">${lignes}
          <li class="item badge"><span></span><span class="ty"><img src="img/badges/${p.b}.png" alt=""></span><span class="tx"><b style="font-size:15px">Badge ${esc(badgeNom[p.b] || 'de partie')}</b><small>Se gagne en réussissant le quiz · +50 points · ouvre la partie suivante</small></span><span></span></li>
        </ul>
        <div class="ajout">
          <button type="button" data-ajout="lecon-${pi}">${ic('i-plus')}Leçon</button>
          <button type="button" data-ajout="coffre-${pi}">${ic('i-plus')}Coffre bonus</button>
          ${p.it.some(x => x.t === 'quiz') ? '' : `<button type="button" data-ajout="quiz-${pi}">${ic('i-plus')}Quiz</button>`}
        </div></section>`;
    }).join('');
    const h = Math.floor(tot.d / 60), m = tot.d % 60;
    $('#resume-f').innerHTML = `<span><b>${parties.length}</b> parties</span><span><b>${tot.l}</b> leçons</span><span><b>${tot.c}</b> coffres bonus</span><span><b>${tot.q}</b> quiz</span><span><b>${h} h ${String(m).padStart(2, '0')}</b> de vidéo</span><span><b>${Math.min(nOff, tot.l)}</b> vidéos offertes</span>`;
    rendMini();
    rendEchOuvre();
  }

  function rendMini() {
    let rang = 0;
    const nOff = offertes();
    $('#mini-chemin').innerHTML = parties.map((p, pi) => `<div class="mc-part ${p.ech > 1 ? 'ferme' : ''}"><span>Partie ${pi + 1}</span><span>${p.ech > 1 ? 'échéance ' + p.ech : 'ouverte à l\'achat'}</span></div>` +
      p.it.map(x => {
        const dec = ['0', '-26px', '0', '26px'][rang % 4];
        if (x.t === 'lecon') { rang++; return `<div class="mc-n ${rang <= nOff ? 'off' : ''}" style="transform:translateX(${dec})" title="${esc(x.n)}">${ic(rang <= nOff ? 'i-play' : 'i-cadenas')}</div>`; }
        return `<div class="mc-n ${x.t === 'coffre' ? 'co' : ''}" style="transform:translateX(${dec})" title="${esc(x.n)}">${ic(icType[x.t])}</div>`;
      }).join('') + `<div class="mc-n bd" title="Badge"><img src="img/badges/${p.b}.png" alt=""></div>`).join('');
  }

  function rendEchOuvre() {
    $('#ech-ouvre').innerHTML = Array.from({ length: nbEch() }, (_, n) => {
      const ps = parties.map((p, i) => p.ech === n + 1 ? i + 1 : 0).filter(Boolean);
      const der = n + 1 === nbEch();
      return `<li class="${n === 0 ? 'paye' : ''}"><span class="pt">${n + 1}</span><div><b>Échéance ${n + 1}${n === 0 ? ', le jour de l\'achat' : ''}</b><small>${ps.length ? 'Ouvre ' + (ps.length > 1 ? 'les parties ' + ps.join(' et ') : 'la partie ' + ps[0]) : 'N\'ouvre aucune partie'}${der ? ' et l\'attestation' : ''}</small></div><span></span></li>`;
    }).join('');
  }

  const ou = s => s.split('-').map(Number);
  const deplace = (pi, i, sens) => {
    const p = parties[pi], x = p.it[i];
    if (sens < 0 && i === 0) { if (pi === 0) return; p.it.splice(i, 1); parties[pi - 1].it.splice(parties[pi - 1].it.length - (parties[pi - 1].it.at(-1)?.t === 'quiz' && x.t !== 'quiz' ? 1 : 0), 0, x); }
    else if (sens > 0 && i === p.it.length - 1) { if (pi === parties.length - 1) return; p.it.splice(i, 1); parties[pi + 1].it.unshift(x); }
    else { p.it.splice(i, 1); p.it.splice(i + sens, 0, x); }
    changement();
  };

  const prog = $('#pp-prog');
  prog.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.bouge) { const [pi, i] = b.dataset.bouge.split('-'); deplace(+pi, +i, b.dataset.bouge.endsWith('--1') ? -1 : 1); return; }
    if (b.dataset.suppr) {
      const [pi, i] = ou(b.dataset.suppr), avant = copie(parties), nom = parties[pi].it[i].n;
      parties[pi].it.splice(i, 1); changement();
      toast(`« ${nom} » retiré du programme.`, () => { parties = avant; changement(); });
      return;
    }
    if (b.dataset.bougep) {
      const pi = +b.dataset.bougep.split('-')[0], s = b.dataset.bougep.endsWith('--1') ? -1 : 1;
      const [x] = parties.splice(pi, 1); parties.splice(pi + s, 0, x); changement(); return;
    }
    if (b.dataset.supprp) {
      const pi = +b.dataset.supprp, avant = copie(parties);
      parties.splice(pi, 1); changement();
      toast(`Partie ${pi + 1} retirée.`, () => { parties = avant; changement(); });
      return;
    }
    if (b.dataset.ajout) {
      const [t, pi] = b.dataset.ajout.split('-'), p = parties[+pi];
      const neuf = t === 'lecon' ? { t, n: 'Nouvelle leçon', d: 0, v: 0 } : t === 'coffre' ? { t, n: 'Coffre bonus', c: 'Contenu à choisir' } : { t, n: `Quiz de la partie ${+pi + 1}`, q: 3 };
      const q = p.it.findIndex(x => x.t === 'quiz');
      if (t !== 'quiz' && q > -1) p.it.splice(q, 0, neuf); else p.it.push(neuf);
      changement();
      toast(t === 'lecon' ? 'Leçon ajoutée avant le quiz. Touche son titre pour y mettre la vidéo.' : t === 'coffre' ? 'Coffre bonus ajouté.' : 'Quiz ajouté en fin de partie.');
      return;
    }
    if (b.dataset.ouvrir) {
      const [pi, i] = ou(b.dataset.ouvrir), x = parties[pi].it[i];
      if (x.t === 'lecon') ouvreLecon(pi, i);
      else if (x.t === 'quiz') { $('#t-quiz').textContent = x.n; location.hash = 'quiz-edit'; }
      else location.hash = 'badges';
    }
  });
  prog.addEventListener('change', e => {
    if (e.target.dataset.nom) { parties[+e.target.dataset.nom].n = e.target.value; marque(true); rendMini(); }
    if (e.target.dataset.ech) { parties[+e.target.dataset.ech].ech = +e.target.value; changement(); }
  });
  $('#b-partie').addEventListener('click', () => {
    parties.push({ n: 'Nouvelle partie', b: 'coiffure', ech: nbEch(), it: [{ t: 'lecon', n: 'Nouvelle leçon', d: 0, v: 0 }, { t: 'quiz', n: `Quiz de la partie ${parties.length + 1}`, q: 3 }] });
    changement();
    toast('Partie ajoutée en fin de formation, avec une leçon et un quiz.');
  });
  $('#b-publier').addEventListener('click', () => { publie = copie(parties); marque(false); toast('Publié. Les élèves voient le nouvel ordre, leur progression est gardée.'); });
  $('#b-annuler').addEventListener('click', () => { parties = copie(publie); marque(false); rendProg(); });
  rendProg();
  $('#g-nb').addEventListener('change', () => { marque(true); rendProg(); });
  $('#p-nb').addEventListener('change', () => { parties.forEach(p => { p.ech = Math.min(p.ech, nbEch()); }); changement(); });

  // Glisser-déposer
  let tire = null;
  prog.addEventListener('dragstart', e => {
    const li = e.target.closest('.item:not(.badge)'); if (!li) return;
    tire = [+li.dataset.p, +li.dataset.i];
    li.classList.add('glisse');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', 'x'); } catch (_) {}
  });
  prog.addEventListener('dragend', () => { tire = null; $$('.glisse,.cible', prog).forEach(x => x.classList.remove('glisse', 'cible')); });
  prog.addEventListener('dragover', e => {
    if (!tire) return;
    const ul = e.target.closest('.items'); if (!ul) return;
    e.preventDefault();
    $$('.cible', prog).forEach(x => x.classList.remove('cible'));
    e.target.closest('.item')?.classList.add('cible');
  });
  prog.addEventListener('drop', e => {
    const ul = e.target.closest('.items'); if (!ul || !tire) return;
    e.preventDefault();
    const [pi, i] = tire, x = parties[pi].it[i];
    const li = e.target.closest('.item');
    const dp = +ul.dataset.liste;
    let di = li && !li.classList.contains('badge') ? +li.dataset.i : parties[dp].it.length;
    parties[pi].it.splice(i, 1);
    if (pi === dp && i < di) di--;
    parties[dp].it.splice(di, 0, x);
    changement();
  });

  // ===== Modifier une leçon
  const chapitres = [['0:00', 'Le matériel'], ['2:10', 'Mouiller et protéger'], ['6:00', 'Le sens du démêlage'], ['10:30', 'Finir les longueurs']];
  const rendChap = () => {
    $('#chap-l').innerHTML = chapitres.map(([t, n], i) => `<div class="r"><input aria-label="Moment du chapitre ${i + 1}" id="ch-t-${i}" value="${esc(t)}"><input aria-label="Titre du chapitre ${i + 1}" id="ch-n-${i}" value="${esc(n)}"><button class="mini" type="button" data-chs="${i}" aria-label="Retirer le chapitre ${i + 1}">${ic('i-corbeille')}</button></div>`).join('');
  };
  rendChap();
  $('#chap-l').addEventListener('input', e => { const m = e.target.id.match(/ch-([tn])-(\d+)/); if (m) chapitres[+m[2]][m[1] === 't' ? 0 : 1] = e.target.value; });
  $('#chap-l').addEventListener('click', e => { const b = e.target.closest('[data-chs]'); if (b) { chapitres.splice(+b.dataset.chs, 1); rendChap(); } });
  $('#b-chap').addEventListener('click', () => { chapitres.push(['', 'Nouveau chapitre']); rendChap(); $('#chap-l .r:last-child input')?.focus(); });
  $('#l-video').addEventListener('change', e => { const f = e.target.files[0]; if (f) $('#l-video-t').textContent = f.name + ' prête à envoyer'; });

  function ouvreLecon(pi, i) {
    const p = parties[pi], x = p.it[i];
    const lecons = p.it.filter(y => y.t === 'lecon'), k = lecons.indexOf(x) + 1;
    let rang = 0;
    parties.some((q, qi) => q.it.some(y => { if (y.t === 'lecon') rang++; return y === x; }));
    $('#lec-fil').textContent = `PARTIE ${pi + 1} · LEÇON ${k} SUR ${lecons.length}`;
    $('#t-lec').textContent = x.n;
    $('#l-titre').value = x.n;
    $('#l-partie').innerHTML = parties.map((q, qi) => `<option ${qi === pi ? 'selected' : ''}>Partie ${qi + 1} · ${esc(q.n)}</option>`).join('');
    $('#l-offerte').checked = rang <= offertes();
    $('#l-video-t').textContent = x.v ? 'Remplacer la vidéo' : 'Ajouter la vidéo';
    location.hash = 'lecon-edit';
  }
  $('#l-partie').innerHTML = parties.map((q, qi) => `<option ${qi === 0 ? 'selected' : ''}>Partie ${qi + 1} · ${esc(q.n)}</option>`).join('');
  $('#l-titre').addEventListener('input', e => { $('#t-lec').textContent = e.target.value || 'Leçon sans titre'; });

  // ===== Modifier un quiz
  const qs = [
    { q: 'Avant de démêler, que fais-tu en premier ?', c: ['Je démêle des racines vers les pointes', 'J\'observe la chevelure et le cuir chevelu', 'Je mouille toute la tête à l\'eau froide'], b: 1, ok: 'Oui. On lit le cheveu avant de toucher au peigne.' },
    { q: 'Dans quel sens démêles-tu ?', c: ['Des pointes vers les racines', 'Des racines vers les pointes', 'Peu importe le sens'], b: 0, ok: 'Exact. On part des pointes, mèche par mèche.' },
    { q: 'Le peigne accroche un nœud. Que fais-tu ?', c: ['Je tire plus fort', 'Je coupe la mèche', 'Je reprends le nœud du bout des doigts'], b: 2, ok: 'Bien. On défait le nœud doucement, sans casser.' }
  ];
  const rendQuiz = () => {
    $('#questions-q').innerHTML = qs.map((x, n) => `<div class="qq">
      <div class="t"><span class="etq">QUESTION ${n + 1}</span><button class="mini" type="button" data-qs="${n}" aria-label="Retirer la question ${n + 1}">${ic('i-corbeille')}</button></div>
      <div class="champ"><label for="qq-${n}">Question</label><input id="qq-${n}" value="${esc(x.q)}"></div>
      <div class="rep-l" role="radiogroup" aria-label="Réponses, coche la bonne">${x.c.map((c, k) => `<label><input type="radio" name="bon-${n}" id="qb-${n}-${k}" ${k === x.b ? 'checked' : ''} aria-label="Bonne réponse : ${esc(c)}"><input type="text" id="qc-${n}-${k}" value="${esc(c)}" aria-label="Réponse ${k + 1}"></label>`).join('')}</div>
      <div class="champ"><label for="qe-${n}">Explication montrée après la réponse</label><input id="qe-${n}" value="${esc(x.ok)}"></div>
      <small class="sable">Coche le rond de la bonne réponse.</small>
    </div>`).join('');
  };
  rendQuiz();
  $('#questions-q').addEventListener('click', e => { const b = e.target.closest('[data-qs]'); if (b && qs.length > 1) { qs.splice(+b.dataset.qs, 1); rendQuiz(); } });
  $('#b-question').addEventListener('click', () => { qs.push({ q: '', c: ['', '', ''], b: 0, ok: '' }); rendQuiz(); $(`#qq-${qs.length - 1}`).focus(); });
  $('#questions-q').addEventListener('input', e => {
    const m = e.target.id.match(/^q([qce])-(\d+)(?:-(\d+))?$/); if (!m) return;
    const x = qs[+m[2]]; if (m[1] === 'q') x.q = e.target.value; else if (m[1] === 'e') x.ok = e.target.value; else x.c[+m[3]] = e.target.value;
  });
  $('#questions-q').addEventListener('change', e => { const m = e.target.id.match(/^qb-(\d+)-(\d+)$/); if (m) qs[+m[1]].b = +m[2]; });

  // ===== Badges et points
  const badges = [['premier', 'Premier pas', 'Première leçon finie', 301], ['serie', '3 jours d\'affilée', 'Venir 3 jours de suite', 164], ['diagnostic', 'Diagnostic', 'Fin de la partie 1', 41], ['extensions', 'Extensions', 'Fin de la partie 2', 22], ['prothese', 'Prothèse', 'Fin de la partie 3', 11], ['salon', 'Mon salon', 'Fin de la partie 4', 9], ['quiz', 'Quiz parfait', 'Un quiz sans erreur', 37], ['points', '1 000 points', 'Atteindre 1 000 points', 6], ['diplome', 'Formation finie', 'Toutes les parties', 9]];
  $('#liste-badges').innerHTML = badges.map(([i, n, r, c]) => `<div class="c"><img src="img/badges/${i}.png" alt=""><div><b>${n}</b><small>${r}</small><span class="n">Gagné par ${c} élèves</span></div></div>`).join('');
  const vu = () => { $('#vu-eleve').textContent = `Une leçon +${$('#b-lecon').value || 0} · un quiz +${$('#b-quiz').value || 0} · un badge +${$('#b-badge').value || 0}`; };
  ['#b-lecon', '#b-quiz', '#b-badge'].forEach(s => $(s).addEventListener('input', vu));
  vu();

  // ===== Les élèves (exemples)
  const eleves = [
    { n: 'Awa D.', m: 'awa@exemple.fr', f: 'Les bases de la coiffure afro', k: 'bases', pct: 38, pts: 240, vu: 'aujourd\'hui', pay: [3, 1, 'mois'], type: 'payante', ins: '22 décembre 2026', j0: [22, 0] },
    { n: 'Inès M.', m: 'ines@exemple.fr', f: 'Coloration sur cheveux afro', k: 'gratuit', pct: 0, off: 2, pts: 20, vu: 'il y a 40 min', type: 'gratuit', ins: '29 décembre 2026' },
    { n: 'Fatou K.', m: 'fatou@exemple.fr', f: 'Les bases de la coiffure afro', k: 'bases', pct: 64, pts: 610, vu: 'aujourd\'hui', pay: [3, 2, 'mois'], type: 'payante', ins: '12 novembre 2026', j0: [12, -1] },
    { n: 'Grâce L.', m: 'grace@exemple.fr', f: 'Coloration sur cheveux afro', k: 'coloration', pct: 52, pts: 420, vu: 'hier', pay: [3, 2, 'mois'], type: 'payante', ins: '22 novembre 2026', j0: [22, -1] },
    { n: 'Mariam S.', m: 'mariam@exemple.fr', f: 'Pack Pro', k: 'bases', pct: 23, pts: 180, vu: 'il y a 3 h', pay: [1, 1, 'une'], type: 'payante', ins: '20 décembre 2026', j0: [20, 0] },
    { n: 'Sarah N.', m: 'sarah@exemple.fr', f: 'Les bases de la coiffure afro', k: 'bases', pct: 41, pts: 300, vu: 'il y a 9 jours', pay: [3, 1, 'mois', 1], type: 'payante retard inactive', ins: '22 novembre 2026', j0: [22, -1] },
    { n: 'Kadiatou B.', m: 'kadiatou@exemple.fr', f: 'Locks : création et entretien', k: 'locks', pct: 47, pts: 350, vu: 'il y a 12 jours', pay: [4, 1, 'mois', 1], type: 'payante retard inactive', ins: '15 novembre 2026', j0: [15, -1] },
    { n: 'Christelle A.', m: 'christelle@exemple.fr', f: 'Coloration sur cheveux afro', k: 'coloration', pct: 81, pts: 890, vu: 'hier', pay: [3, 2, 'mois', 1], type: 'payante retard', ins: '26 octobre 2026', j0: [26, -2] },
    { n: 'Nadia T.', m: 'nadia@exemple.fr', f: 'Les bases de la coiffure afro', k: 'bases', pct: 55, pts: 470, vu: 'il y a 2 jours', pay: [4, 2, 'deux'], type: 'payante', ins: '8 décembre 2026', j0: [8, 0] },
    { n: 'Océane B.', m: 'oceane@exemple.fr', f: 'Les bases de la coiffure afro', k: 'gratuit', pct: 0, off: 1, pts: 10, vu: 'il y a 8 jours', type: 'gratuit inactive', ins: '20 décembre 2026' }
  ];
  const etatPay = x => {
    if (!x.pay) return '<span class="etat a">Compte gratuit</span>';
    const [n, k, r, ret] = x.pay;
    if (r === 'une') return '<span class="etat pub">En une fois</span>';
    return ret ? `<span class="etat x">${k + 1} sur ${n} en retard</span>` : `<span class="etat r">${k} sur ${n} payées</span>`;
  };
  let filtreE = 'tout', eleveCourant = 0;
  function rendEleves() {
    const q = $('#cherche-e').value.trim().toLowerCase();
    const liste = eleves.map((x, i) => [x, i]).filter(([x]) => (filtreE === 'tout' || x.type.split(' ').includes(filtreE)) && (!q || (x.n + ' ' + x.m).toLowerCase().includes(q)));
    $('#t-eleves').innerHTML = liste.map(([x, i]) => `<tr class="clic" data-el="${i}" tabindex="0">
      <td><div class="qui"><span class="ini">${esc(x.n[0])}</span><div><b>${esc(x.n)}</b><small>${esc(x.m)}</small></div></div></td>
      <td>${esc(x.type.includes('gratuit') ? 'Essai : ' + x.f : x.f)}</td>
      <td>${x.pay ? `<div class="prog"><div class="jauge" style="flex:1"><i style="width:${x.pct}%"></i></div><span>${x.pct} %</span></div>` : `${x.off} vidéo${x.off > 1 ? 's' : ''} offerte${x.off > 1 ? 's' : ''} sur 3`}</td>
      <td>${x.pts}</td><td>${esc(x.vu)}</td><td>${etatPay(x)}</td></tr>`).join('') || '<tr><td colspan="6" class="sable">Aucune élève ne correspond.</td></tr>';
    $('#compte-e').textContent = `${liste.length} élève${liste.length > 1 ? 's' : ''} affichée${liste.length > 1 ? 's' : ''} sur 376. Liste d'exemple.`;
  }
  rendEleves();
  filtre('filtres-e', f => { filtreE = f; rendEleves(); });
  $('#cherche-e').addEventListener('input', rendEleves);
  const ouvreEleve = i => { eleveCourant = i; rendFiche(); location.hash = 'eleve'; };
  $('#t-eleves').addEventListener('click', e => { const tr = e.target.closest('[data-el]'); if (tr) ouvreEleve(+tr.dataset.el); });
  $('#t-eleves').addEventListener('keydown', e => { const tr = e.target.closest('[data-el]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ouvreEleve(+tr.dataset.el); } });

  const partsDe = {
    coloration: [['Lire la matière avant la couleur', 'coiffure'], ['Préparer et protéger', 'coiffure'], ['Appliquer la couleur', 'coiffure'], ['Les mèches et les reflets', 'coiffure'], ['Entretenir la couleur', 'coiffure']],
    locks: [['Comprendre le cheveu à locks', 'coiffure'], ['Créer les locks', 'coiffure'], ['Entretenir les locks', 'coiffure'], ['Coiffer sur locks', 'coiffure']]
  };
  function rendFiche() {
    const x = eleves[eleveCourant];
    $('#fe-ini').textContent = x.n[0];
    $('#t-fe').textContent = x.n;
    $('#fe-sous').textContent = `${x.m} · inscrite le ${x.ins}`;
    $('#fe-form').textContent = x.pay ? x.f : 'Compte gratuit';
    $('#fe-pct').textContent = x.pay ? x.pct + ' %' : `${x.off} sur 3 vidéos offertes`;
    $('#fe-pts').textContent = x.pts + ' points';
    const ps = x.k === 'bases' || x.k === 'gratuit' ? parties.map(p => [p.n, p.b]) : partsDe[x.k];
    const fait = x.pct / 100 * ps.length;
    $('#fe-parts').innerHTML = ps.map(([n, b], i) => {
      const v = Math.max(0, Math.min(1, fait - i));
      const ouverte = !x.pay ? i === 0 : x.pay[2] === 'une' || i < Math.ceil(ps.length * x.pay[1] / x.pay[0]);
      return `<div class="l"><img src="img/badges/${v >= 1 ? b : b + '-gris'}.png" alt=""><div><b>Partie ${i + 1} · ${esc(n)}</b><small>${!ouverte ? 'Fermée, s\'ouvre avec une échéance' : v >= 1 ? 'Finie, badge gagné' : v > 0 ? 'En cours' : 'Ouverte, pas commencée'}</small><div class="jauge" style="margin-top:6px"><i style="width:${Math.round(v * 100)}%"></i></div></div><span class="etat ${v >= 1 ? 'pub' : ouverte ? 'r' : 'a'}">${Math.round(v * 100)} %</span></div>`;
    }).join('');
    // Échéances
    if (!x.pay) { $('#fe-mode').textContent = 'Pas encore d\'achat'; $('#fe-ech').innerHTML = '<li><span class="pt">0</span><div><b>Aucun paiement</b><small>A vu ' + x.off + ' vidéo(s) offerte(s). La fenêtre d\'achat lui est proposée après la 3e.</small></div><span></span></li>'; }
    else {
      const [n, k, r, ret] = x.pay;
      $('#fe-mode').textContent = r === 'une' ? 'En une fois, accès à vie' : `En ${n} fois, ${r === 'mois' ? 'un paiement par mois' : 'toutes les 2 semaines'}`;
      const [jour, dm] = x.j0;
      $('#fe-ech').innerHTML = Array.from({ length: n }, (_, i) => {
        const dt = r === 'deux' ? new Date(2026, 11 + dm, jour + 14 * i) : new Date(2026, 11 + dm + i, jour);
        const d = dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
        const st = i < k ? ['paye', 'Payée', 'pub'] : i === k && ret ? ['', 'En retard', 'x'] : i === k ? ['', 'Prochaine', 'v'] : ['', 'À venir', 'a'];
        return `<li class="${st[0]}"><span class="pt">${i + 1}</span><div><b>${d}</b><small>Montant à définir</small></div><span class="etat ${st[2]}">${st[1]}</span></li>`;
      }).join('');
    }
    const g = ['premier', 'serie', 'diagnostic', 'extensions', 'prothese', 'salon'].filter((b, i) => x.pay ? i < 2 + Math.floor(x.pct / 25) : i === 0 && x.off);
    $('#fe-badges').innerHTML = g.length ? g.map(b => `<img src="img/badges/${b}.png" alt="Badge ${b}" title="${b}">`).join('') : '<p class="sable">Pas encore de badge.</p>';
    $('#fe-act').innerHTML = [[x.vu, 'Dernière visite'], ['il y a 2 jours', 'A fini une leçon, +10 points'], ['22 déc.', 'A posé une question à Merline'], [x.ins.replace(' 2026', ''), 'Compte créé']].map(([t, a]) => `<li><time>${esc(t)}</time><span>${esc(a)}</span></li>`).join('');
  }
  rendFiche();
  $('#f-points').addEventListener('submit', () => {
    const n = parseInt($('#fp-n').value, 10) || 0;
    eleves[eleveCourant].pts = Math.max(0, eleves[eleveCourant].pts + n);
    rendFiche(); rendEleves();
    toast(`${n >= 0 ? '+' : ''}${n} points pour ${fin(eleves[eleveCourant].n)} Elle reçoit ton message.`);
  });

  // ===== Questions et messages
  const convs = [
    { qui: 'Awa D.', ou: 'Démêler sans casser', img: 'merline-travail', t: 'lecon', fil: [['elle', 'Je peux utiliser un peigne en bois, ou il faut un démêloir spécial ?', 'il y a 1 h']] },
    { qui: 'Inès M.', ou: 'Lire la base naturelle · vidéo offerte', img: 'resultat', t: 'lecon', fil: [['elle', 'La formation complète existe-t-elle en plusieurs fois ?', 'aujourd\'hui']] },
    { qui: 'Fatou K.', ou: 'Poser mèche après mèche', img: 'geste', t: 'lecon', fil: [['elle', 'Ma mèche glisse au bout de deux jours. Je serre trop ou pas assez ?', 'hier']] },
    { qui: 'Nadia T.', ou: 'Message privé', t: 'prive', fil: [['elle', 'Je pars 10 jours en voyage. Mon échéance du 5 janvier peut-elle attendre mon retour ?', 'hier']] },
    { qui: 'Grâce L.', ou: 'Choisir la bonne nuance', img: 'resultat', t: 'lecon', fil: [['elle', 'Sur une base très foncée, je monte de combien de tons au maximum ?', '26 déc.'], ['nous', 'Deux tons en une fois, pas plus. Au-delà, on prépare le cheveu sur deux séances.', 'Merline · 26 déc.']] },
    { qui: 'Awa D.', ou: 'Démêler sans casser', img: 'merline-travail', t: 'lecon', fil: [['elle', 'Combien de temps pour démêler une chevelure très épaisse ?', '27 déc.'], ['nous', 'Compte le temps qu\'il faut, sans forcer. Je te montre ça dans la vidéo bonus.', 'Merline · 27 déc.']] }
  ];
  const attente = c => c.fil.at(-1)[0] === 'elle';
  let filtreQ = 'attente', convCourante = 0;
  const visibles = () => convs.map((c, i) => [c, i]).filter(([c]) => filtreQ === 'tout' || (filtreQ === 'attente' ? attente(c) : c.t === filtreQ));
  function rendConvs() {
    const v = visibles();
    if (!v.some(([, i]) => i === convCourante) && v.length) convCourante = v[0][1];
    $('#convs').innerHTML = v.map(([c, i]) => `<button type="button" class="conv ${attente(c) ? '' : 'lu'}" data-cv="${i}" aria-pressed="${i === convCourante}"><span class="ini">${esc(c.qui[0])}</span><span><b>${esc(c.qui)} · ${esc(c.ou)}</b><small>${esc(c.fil.at(-1)[1])}</small></span><span class="pt" aria-label="${attente(c) ? 'Sans réponse' : 'Répondue'}"></span></button>`).join('') || '<p class="sable">Plus aucune question en attente. Bravo.</p>';
    const n = convs.filter(attente).length;
    $('#nb-q').textContent = n; $('#nb-q').hidden = !n;
    rendConv();
  }
  function rendConv() {
    const c = convs[convCourante];
    $('#q-contexte').innerHTML = c.img ? `<img src="img/${c.img}.jpg" alt=""><span><b>${esc(c.qui)}</b> sous la leçon « ${esc(c.ou.split(' · ')[0])} »</span>` : `<span><b>${esc(c.qui)}</b> t'écrit en privé</span>`;
    $('#q-msgs').innerHTML = c.fil.map(([qui, t, d]) => `<div class="msg ${qui}">${esc(t)}<small>${esc(qui === 'elle' ? c.qui + ' · ' + d : d)}</small></div>`).join('');
    $('#q-public').closest('label').hidden = c.t === 'prive';
  }
  rendConvs();
  filtre('filtres-q', f => { filtreQ = f; rendConvs(); });
  $('#convs').addEventListener('click', e => { const b = e.target.closest('[data-cv]'); if (b) { convCourante = +b.dataset.cv; rendConvs(); } });
  $$('[data-modele]').forEach(b => b.addEventListener('click', () => { $('#q-rep').value = b.dataset.modele; $('#q-rep').focus(); }));
  $('#f-rep').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('#q-rep').value.trim(); if (!t) { $('#q-rep').focus(); return; }
    const c = convs[convCourante];
    c.fil.push(['nous', t, 'Merline · à l\'instant']);
    $('#q-rep').value = '';
    toast(`Réponse envoyée à ${fin(c.qui)} Elle reçoit une notification.`);
    rendConv();
    setTimeout(rendConvs, 900);
  });

  // ===== Communauté
  const posts = [
    { qui: 'Fatou K.', ou: 'Partie 2 · il y a 3 h', txt: 'Ma première pose d\'extensions brésiliennes. Merci pour la fiche technique !', img: 'geste', accord: true },
    { qui: 'Mariam S.', ou: 'Session de janvier · hier', txt: 'Qui vient à la session de janvier ? On pourrait faire le trajet ensemble depuis Saint-Denis.' },
    { qui: 'Christelle A.', ou: 'Coloration · hier', txt: 'Ma cliente de samedi, deux tons plus clair. Je suis fière du résultat.', img: 'resultat', accord: false }
  ];
  const rendPosts = () => {
    $('#posts').innerHTML = posts.map((p, i) => `<article class="post" data-po="${i}">
      ${p.img ? `<div class="ph"><img src="img/${p.img}.jpg" alt="Photo envoyée par ${esc(p.qui)}"></div>` : ''}
      <div class="in"><div class="qui"><span class="ini">${esc(p.qui[0])}</span><div><b>${esc(p.qui)}</b><small>${esc(p.ou)}</small></div></div>
        <p>${esc(p.txt)}</p>
        ${p.img ? (p.accord ? '<span class="etat pub">Accord écrit de la cliente joint</span>' : '<span class="etat x">Pas d\'accord écrit de la cliente</span>') : '<span class="etat a">Message sans photo</span>'}
        <div class="act">${p.img && !p.accord ? '<button class="btn btn-creme" type="button" data-pa="demande">Demander l\'accord</button>' : '<button class="btn btn-creme" type="button" data-pa="ok">Publier</button>'}<button class="btn btn-ligne" type="button" data-pa="non">Refuser</button></div>
      </div></article>`).join('');
    $('#posts-vide').hidden = posts.length > 0;
    $('#nb-c').textContent = posts.length; $('#nb-c').hidden = !posts.length;
  };
  rendPosts();
  $('#posts').addEventListener('click', e => {
    const b = e.target.closest('[data-pa]'); if (!b) return;
    const card = b.closest('[data-po]'), i = +card.dataset.po, p = posts[i];
    if (b.dataset.pa === 'demande') { toast(`Message envoyé à ${p.qui} : la photo sera publiée avec l'accord écrit de sa cliente.`); return; }
    card.classList.add('part');
    setTimeout(() => {
      posts.splice(i, 1); rendPosts();
      toast(b.dataset.pa === 'ok' ? `Publication de ${p.qui} visible dans la communauté.` : `Publication refusée. ${p.qui} reçoit un message.`, () => { posts.splice(i, 0, p); rendPosts(); });
    }, 300);
  });

  // ===== Packs
  const contenus = ['Les bases de la coiffure afro', 'Coloration sur cheveux afro', 'Locks : création et entretien', 'Coiffures de mariée', 'Vidéos bonus de Merline', 'Questions à Merline en priorité', 'Réservation en avance pour la salle', 'Formations à venir'];
  const packs = [['Essentiel', 'Une formation pour démarrer', [0]], ['Pro', 'Trois formations pour élargir ta carte', [0, 1, 2, 4, 5]], ['Intégral', 'Toute l\'académie, même les prochaines formations', [0, 1, 2, 3, 4, 5, 6, 7]]];
  $('#packs-a').innerHTML = packs.map(([n, d, c], k) => `<div class="pk ${k === 1 ? 'vedette' : ''}">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3 class="or">${n}</h3>${k === 1 ? '<span class="etat r">Mis en avant</span>' : ''}</div>
    <div class="champ"><label for="pk-d-${k}">Phrase</label><input id="pk-d-${k}" value="${esc(d)}"></div>
    <div class="champ"><label for="pk-p-${k}">Prix en une fois</label><input id="pk-p-${k}" placeholder="À définir avec Merline"></div>
    <span class="etq">CE QUI EST DEDANS</span>
    ${contenus.map((x, i) => `<label class="case"><input type="checkbox" id="pk-${k}-${i}" ${c.includes(i) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}
  </div>`).join('');

  // ===== Formation en salle : les places
  const rendPlaces = () => { const m = Math.min(40, Math.max(7, +$('#s-max').value || 12)); $('#places').innerHTML = Array.from({ length: m }, (_, i) => `<i class="${i < 7 ? 'p' : ''}" title="${i < 7 ? 'Réservée' : 'Libre'}"></i>`).join(''); };
  rendPlaces();
  $('#s-max').addEventListener('input', rendPlaces);

  // ===== Pages du site
  $('#pages-l').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.dataset.va || b.dataset.toast) return;
    $$('#pages-l button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  // ===== Annonces et e-mails automatiques
  const mails = [['E-mail d\'accès', 'Juste après un paiement, avec le lien du mot de passe'], ['Rappel d\'échéance', '3 jours avant chaque paiement'], ['Rappel de leçon', 'Une fois par jour si l\'élève l\'a activé'], ['Réponse de Merline', 'Dès qu\'une question reçoit une réponse'], ['Badge gagné', 'Avec les points gagnés'], ['Attestation disponible', 'À la fin du parcours'], ['Échéance en retard', 'À 1, 3 et 7 jours']];
  $('#mails-auto').innerHTML = mails.map(([n, q], i) => `<label class="case" style="justify-content:space-between;padding:10px 12px;border:1px solid var(--trait);border-radius:12px;background:var(--noir)"><span><b style="display:block;font-size:14px">${n}</b><small class="sable">${q}</small></span><span class="inter"><input type="checkbox" id="ma-${i}" checked><i></i></span></label>`).join('');
  $('#f-annonce').addEventListener('submit', e => {
    e.preventDefault();
    const sel = $('#an-qui'), par = [$('#an-app').checked && 'notification', $('#an-mail').checked && 'e-mail'].filter(Boolean);
    if (!par.length) { toast('Choisis au moins un moyen d\'envoi.'); return; }
    $('#fen-recap').textContent = `« ${$('#an-titre').value} » partira à ${sel.value} personnes, par ${par.join(' et ')}.`;
    ouvreFen('fen-envoi');
  });

  montre();
}
