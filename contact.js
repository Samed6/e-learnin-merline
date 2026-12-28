// Page contact : maquette, rien n'est envoyé
{
  const f = document.getElementById('f-contact');
  f?.addEventListener('submit', e => {
    e.preventDefault();
    const p = document.getElementById('c-prenom').value.trim();
    document.getElementById('ct-qui').textContent = p || 'merci';
    const ok = document.getElementById('ct-fait'); ok.hidden = false; ok.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}
