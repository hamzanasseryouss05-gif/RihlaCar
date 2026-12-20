(() => {
  const slot = document.querySelector('#header-auth');
  if (!slot) return;

  const message = RihlaAuth.takeFlash();
  if (message) {
    const note = document.createElement('p');
    note.className = 'flash-banner';
    note.textContent = message;
    document.body.prepend(note);
  }

  const user = RihlaAuth.session();
  if (!user) {
    slot.innerHTML = '<a class="login-link" href="login.html">Connexion</a>';
    return;
  }

  const href = user.role === RihlaConfig.roles.admin ? 'pages/dashboard.html' : 'pages/account.html';
  const label = user.role === RihlaConfig.roles.admin ? 'Admin' : 'Mon espace';
  const firstName = user.name.trim().split(/\s+/)[0];
  slot.innerHTML = `<a class="login-link" href="${href}">${label}<span>${escapeHtml(firstName)}</span></a>`;

  const nav = document.querySelector('#site-nav');
  if (!nav) return;
  const logout = document.createElement('button');
  logout.type = 'button';
  logout.className = 'nav-logout';
  logout.textContent = 'Déconnexion';
  logout.dataset.logout = '';
  nav.appendChild(logout);
})();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}
