// Page d'inscription : un compte simple, avec Google ou avec son e-mail (maquette, rien n'est envoyé)
{
  const $ = (s, r = document) => r.querySelector(s);
  const v = $('.voir');
  v?.addEventListener('click', () => { const on = v.getAttribute('aria-pressed') !== 'true'; v.setAttribute('aria-pressed', on); $('#g-mdp').type = on ? 'text' : 'password'; v.textContent = on ? 'Masquer' : 'Voir'; });
  $('#f-gratuit')?.addEventListener('submit', e => { e.preventDefault(); location.href = 'espace.html#essai'; });
}
