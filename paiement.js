// Page de paiement d'un pack : maquette, rien n'est débité
{
  const $ = s => document.querySelector(s);
  const packs = {
    essentiel: { nom: 'Pack Essentiel', desc: 'Une formation pour démarrer.', liste: ['Les bases de la coiffure afro : 4 parties, 15 leçons', 'Les quiz, les points et les badges', 'Ton attestation de formation'] },
    pro: { nom: 'Pack Pro', desc: 'Trois formations pour élargir ta carte.', liste: ['Les bases de la coiffure afro', 'Coloration sur cheveux afro', 'Locks : création et entretien', 'Les vidéos bonus de Merline'] },
    integral: { nom: 'Pack Intégral', desc: "Toute l'académie, même les prochaines formations.", liste: ['Toutes les formations en ligne, présentes et à venir', 'Les vidéos bonus et les fiches pratiques', 'Une réservation en avance pour les sessions en salle'] }
  };
  const p = packs[new URLSearchParams(location.search).get('pack')] || packs.pro;
  $('#pay-nom').textContent = p.nom;
  $('#pay-desc').textContent = p.desc;
  $('#pay-liste').innerHTML = p.liste.map(l => `<li>${l}</li>`).join('');
  const totaux = { une: 'Prix à définir', mois: '1er paiement à définir', deux: '1er paiement à définir' };
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => { $('#pay-total').textContent = totaux[r.value]; }));
  const fini = qui => { $('#f-pay').hidden = true; $('#pay-qui').textContent = qui || 'bienvenue'; $('#pay-ok').hidden = false; $('#pay-ok').scrollIntoView({ block: 'center' }); };
  $('#f-pay').addEventListener('submit', e => { e.preventDefault(); fini($('#p-prenom').value.trim()); });
  $('#pay-google').addEventListener('click', e => { e.preventDefault(); const f = $('#f-pay'); if (!$('#p-cgv').checked) { $('#p-cgv').focus(); $('#p-cgv').reportValidity(); return; } fini(''); });
}
