{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)');

  // En-tête : fond plein dès qu'on quitte la couverture, menu ouvrant
  const tete = $('.tete');
  const fond = () => tete && tete.classList.toggle('plein', scrollY > 40);
  addEventListener('scroll', fond, { passive: true }); fond();
  // Menu mobile : une pilule flottante en bas de l'écran qui s'ouvre en carte
  const pan0 = $('.panneau');
  if (pan0) {
    const imgs = ['img/merline-travail.jpg', 'img/salon.jpg', 'img/geste.jpg', 'img/resultat.jpg', 'img/merline-portrait.jpg', 'img/merline-visage.jpg', 'img/salon.jpg'];
    const surInsc = document.body.classList.contains('page-insc');
    const ici = location.pathname.split('/').pop() || 'index.html';
    const liens = $$('a', pan0).map((a, i) => {
      const t = [...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
      const s = a.querySelector('span')?.textContent || '';
      const cur = a.getAttribute('href') === ici ? ' aria-current="page"' : '';
      return `<li><a href="${a.getAttribute('href')}" style="--i:${i}"${cur}><span class="num">0${i + 1}</span><span class="mot">${t}<small>${s}</small></span><img src="${imgs[i % imgs.length]}" alt=""></a></li>`;
    }).join('');
    const dock = document.createElement('div');
    dock.className = 'dock';
    dock.innerHTML = `<div class="dock-voile"></div>
      <nav class="dock-carte" id="dock-carte" aria-label="Menu"><span class="etq">MERLINE ACADÉMIE</span><ol class="dock-liens">${liens}</ol>
        <div class="dock-bas"><a class="co" href="espace.html#connexion">Se connecter</a><a href="contact.html">Paris 10e · WhatsApp</a></div></nav>
      <div class="dock-pilule"><button class="dock-menu" type="button" aria-expanded="false" aria-controls="dock-carte"><span class="ic" aria-hidden="true"><i></i><i></i></span><span class="o">MENU</span><span class="f">FERMER</span></button>${surInsc ? '<a class="dock-act sobre" href="espace.html#connexion">Se connecter</a>' : '<a class="dock-act" href="inscription.html">Inscris-toi</a>'}</div>`;
    document.body.append(dock);
    const bt = $('.dock-menu', dock);
    const bascule = o => { dock.classList.toggle('ouvert', o); document.body.classList.toggle('dock-ouvert', o); bt.setAttribute('aria-expanded', o); };
    bt.addEventListener('click', () => bascule(!dock.classList.contains('ouvert')));
    $('.dock-voile', dock).addEventListener('click', () => bascule(false));
    $('.dock-carte', dock).addEventListener('click', e => { if (e.target.closest('a')) bascule(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') bascule(false); });
  }

  const mb = $('.menu-btn'), pan = $('.panneau');
  if (mb && pan) {
    mb.addEventListener('click', () => {
      const o = pan.classList.toggle('ouvert');
      mb.setAttribute('aria-expanded', o);
    });
    pan.addEventListener('click', e => { if (e.target.closest('a')) { pan.classList.remove('ouvert'); mb.setAttribute('aria-expanded', false); } });
  }

  // Compte à rebours jusqu'au 11 janvier 2027 à Paris
  const debut = new Date('2027-01-11T09:00:00+01:00');
  const deux = n => String(n).padStart(2, '0');
  const tic = () => {
    let ms = Math.max(0, debut - new Date());
    const j = Math.floor(ms / 864e5); ms -= j * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4);
    $$('[data-j]').forEach(e => e.textContent = j);
    $$('[data-h]').forEach(e => e.textContent = deux(h));
    $$('[data-m]').forEach(e => e.textContent = deux(m));
  };
  tic(); setInterval(tic, 30000);

  // Accueil : le configurateur de parcours
  const recos = {
    debut: ['Commence par la partie 1 : diagnostic et démêlage.', 'Les bases avant les poses. La formation en ligne te mène ensuite jusqu\'aux extensions et à la prothèse.', 'merline-travail'],
    deja: ['Va droit aux parties 2 et 3 : les poses.', 'Extensions brésiliennes et prothèse capillaire, avec Merline qui corrige ton geste.', 'geste'],
    salon: ['La partie 4 est pour toi : ton salon.', 'Prix, agenda, clientèle fidèle. La formation complète reprend aussi toutes les techniques.', 'salon']
  };
  const puces = $$('.puce[data-k]');
  const choisir = k => {
    const r = recos[k]; if (!r) return;
    puces.forEach(p => p.setAttribute('aria-pressed', p.dataset.k === k));
    $('#reco-t').textContent = r[0];
    $('#reco-p').textContent = r[1];
    $$('.config .vue img').forEach(i => i.classList.toggle('off', i.dataset.v !== r[2]));
    const leg = $('.config .vue .leg'); if (leg) leg.textContent = $(`.puce[data-k="${k}"] b`).textContent.toUpperCase();
  };
  puces.forEach(p => p.addEventListener('click', () => choisir(p.dataset.k)));

  // Lettre d'information : la maquette n'envoie rien
  $$('.lettre').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    $('.msg', f).textContent = 'Maquette : l\'envoi sera branché sur la vraie plateforme.';
  }));

  // Vente : le cadre qui s'ouvre au défilement
  const ouv = $('.ouverture'), cadre = $('.scene .cadre');
  if (ouv && cadre) {
    const etire = () => {
      let p = calme.matches ? 1 : Math.min(1, Math.max(0, -ouv.getBoundingClientRect().top / (ouv.offsetHeight - innerHeight)));
      const e = p * p * (3 - 2 * p);
      cadre.style.setProperty('--w', 34 + 66 * e);
      cadre.style.setProperty('--h', 48 + 52 * e);
      cadre.style.setProperty('--rr', 20 * (1 - e));
      cadre.style.setProperty('--o', .35 + .65 * e);
    };
    addEventListener('scroll', etire, { passive: true });
    addEventListener('resize', etire);
    calme.addEventListener('change', etire);
    etire();
  }

  // Vente : les 4 jours, rail horizontal
  const rail = $('.rail');
  if (rail) {
    const cartes = $$('.jour', rail), puc = $$('.index button');
    let i = 0;
    const va = n => {
      i = Math.max(0, Math.min(cartes.length - 1, n));
      cartes[i].scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    };
    puc.forEach((b, n) => b.addEventListener('click', () => va(n)));
    $('.fleches .prec')?.addEventListener('click', () => va(i - 1));
    $('.fleches .suiv')?.addEventListener('click', () => va(i + 1));
    rail.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); va(i + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); va(i - 1); }
    });
    const vu = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { i = cartes.indexOf(en.target); puc.forEach((b, n) => b.setAttribute('aria-current', n === i)); }
    }), { root: rail, threshold: .6 });
    cartes.forEach(c => vu.observe(c));
  }

  // Vente : la liste qui change le visuel
  const items = $$('.aimer li button');
  items.forEach(b => b.addEventListener('click', () => {
    items.forEach(x => {
      const on = x === b;
      x.setAttribute('aria-expanded', on);
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    $$('.visuel>[data-v]').forEach(v => v.classList.toggle('off', v.dataset.v !== b.dataset.v));
  }));

  // Vente : ton prénom sur l'attestation
  const nom = $('#prenom'), cible = $('#att-nom');
  if (nom && cible) {
    const maj = () => cible.textContent = nom.value.trim() || 'Ton prénom ici';
    nom.addEventListener('input', maj); maj();
  }

  // Vente : badges gagnés, téléphone mis à jour
  const badges = $$('.badge'), msg = $('#badge-msg'), barre = $('.tel .barre-prog'), cpt = $('#tel-cpt');
  const compte = () => {
    const n = $$('.badge[aria-pressed=true]').length;
    if (barre) barre.style.setProperty('--n', n);
    if (cpt) cpt.textContent = `${n} badge${n > 1 ? 's' : ''} sur ${badges.length}`;
    return n;
  };
  badges.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    const n = compte();
    if (msg) msg.textContent = on ? `Badge « ${b.dataset.n} » gagné. ${n} sur ${badges.length}.` : `${n} sur ${badges.length}.`;
  }));
  compte();
}
