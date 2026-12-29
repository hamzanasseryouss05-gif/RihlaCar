// يبدّل زر الدخول حسب حالة المستخدم

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    if (char === '&') return '&amp;';
    if (char === '<') return '&lt;';
    if (char === '>') return '&gt;';
    if (char === '"') return '&quot;';
    return '&#39;';
  });
}

(function () {
  var slot = document.querySelector('#header-auth');
  if (!slot) {
    return;
  }

  var message = RihlaAuth.takeFlash();
  if (message) {
    var note = document.createElement('p');
    note.className = 'flash-banner';
    note.textContent = message;
    document.body.insertBefore(note, document.body.firstChild);
  }

  var user = RihlaAuth.session();
  if (!user) {
    slot.innerHTML = '<a class="login-link" href="login.html">Connexion</a>';
    return;
  }

  var href = 'pages/account.html';
  var label = 'Mon espace';
  if (user.role === RihlaConfig.roles.admin) {
    href = 'pages/dashboard.html';
    label = 'Admin';
  }

  var firstName = user.name.trim().split(/\s+/)[0];
  slot.innerHTML = '<a class="login-link" href="' + href + '">' + label + '<span>' + escapeHtml(firstName) + '</span></a>';

  var nav = document.querySelector('#site-nav');
  if (!nav) {
    return;
  }

  var logout = document.createElement('button');
  logout.type = 'button';
  logout.className = 'nav-logout';
  logout.textContent = 'Déconnexion';
  logout.dataset.logout = '';
  nav.appendChild(logout);
})();
