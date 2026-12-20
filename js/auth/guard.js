(() => {
  const script = document.currentScript;
  const requirement = script?.dataset.require || 'admin';
  const user = RihlaAuth.session();
  const prefix = RihlaAuth.rootPrefix();

  if (!user) {
    const next = encodeURIComponent(RihlaAuth.appPath());
    location.replace(`${prefix}login.html?next=${next}`);
    return;
  }

  const section = RihlaAuth.sectionFromPath(RihlaAuth.appPath());
  const permission = section
    ? RihlaConfig.sections[section]
    : (requirement === 'admin' ? 'admin.access' : 'account.view');
  if (!RihlaAuth.can(permission, user)) {
    RihlaAuth.setFlash('Cette page est réservée à l’administrateur.');
    const fallback = RihlaAuth.can('account.view', user) && RihlaAuth.appPath() !== 'pages/account.html'
      ? `${prefix}pages/account.html`
      : `${prefix}index.html`;
    location.replace(fallback);
    return;
  }

  document.documentElement.classList.remove('auth-pending');
})();
