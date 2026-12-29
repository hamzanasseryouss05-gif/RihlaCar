// يمنع فتح الصفحة إذا لم يكن للمستخدم الصلاحية المناسبة

(function () {
  var script = document.currentScript;
  var requirement = 'admin';
  if (script && script.dataset.require) {
    requirement = script.dataset.require;
  }

  var user = RihlaAuth.session();
  var prefix = RihlaAuth.rootPrefix();

  if (!user) {
    var next = encodeURIComponent(RihlaAuth.appPath());
    location.replace(prefix + 'login.html?next=' + next);
    return;
  }

  var section = RihlaAuth.sectionFromPath(RihlaAuth.appPath());
  var permission = 'account.view';
  if (section) {
    permission = RihlaConfig.sections[section];
  } else if (requirement === 'admin') {
    permission = 'admin.access';
  }

  if (!RihlaAuth.can(permission, user)) {
    RihlaAuth.setFlash('Cette page est réservée à l’administrateur.');
    var fallback = prefix + 'index.html';
    var canOpenAccount = RihlaAuth.can('account.view', user) && RihlaAuth.appPath() !== 'pages/account.html';
    if (canOpenAccount) {
      fallback = prefix + 'pages/account.html';
    }
    location.replace(fallback);
    return;
  }

  document.documentElement.classList.remove('auth-pending');
})();
