// الدخول، التسجيل، والتحقق من الصلاحيات

var RihlaAuth = (function () {
  var storage = RihlaConfig.storage;
  var seedVersion = RihlaConfig.seedVersion;
  var roles = RihlaConfig.roles;
  var permissions = RihlaConfig.permissions;
  var sections = RihlaConfig.sections;
  var seedUsers = RihlaConfig.seedUsers;

  function copySeed(seed) {
    return {
      id: seed.id,
      name: seed.name,
      email: seed.email,
      phone: seed.phone,
      role: seed.role,
      passwordHash: seed.passwordHash,
      seedVersion: seedVersion
    };
  }

  function ensureUsers() {
    var list = RihlaStorage.get(storage.users, []);
    var changed = list.length === 0;

    for (var i = 0; i < seedUsers.length; i++) {
      var seed = seedUsers[i];
      var existing = null;

      for (var j = 0; j < list.length; j++) {
        if (list[j].email === seed.email) {
          existing = list[j];
          break;
        }
      }

      if (!existing) {
        list.push(copySeed(seed));
        changed = true;
      } else if (existing.seedVersion !== seedVersion) {
        existing.passwordHash = seed.passwordHash;
        existing.role = seed.role;
        existing.seedVersion = seedVersion;
        changed = true;
      }
    }

    if (changed) {
      RihlaStorage.set(storage.users, list);
    }
    return list;
  }

  function bytesToHex(buffer) {
    var bytes = new Uint8Array(buffer);
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      var part = bytes[i].toString(16);
      if (part.length === 1) {
        part = '0' + part;
      }
      hex += part;
    }
    return hex;
  }

  async function hashPassword(password) {
    var text = 'rihlacar:' + password;
    var canUseBrowser = window.crypto && window.crypto.subtle && window.isSecureContext;
    if (canUseBrowser) {
      var data = new TextEncoder().encode(text);
      var buffer = await crypto.subtle.digest('SHA-256', data);
      return bytesToHex(buffer);
    }
    return sha256Fallback(text);
  }

  function publicUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role
    };
  }

  function session() {
    var saved = RihlaStorage.get(storage.session, null);
    if (!saved || !saved.id || !saved.email || !saved.role) {
      return null;
    }

    var users = ensureUsers();
    var user = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === saved.id && users[i].email === saved.email) {
        user = users[i];
        break;
      }
    }

    if (!user || user.role !== saved.role || !permissions[user.role]) {
      RihlaStorage.remove(storage.session);
      return null;
    }
    return publicUser(user);
  }

  function can(permission, user) {
    if (user === undefined) {
      user = session();
    }
    if (permission === 'site.view') {
      return true;
    }
    if (!user) {
      return false;
    }
    var list = permissions[user.role] || [];
    return list.indexOf(permission) !== -1;
  }

  function permissionsFor(user) {
    if (user === undefined) {
      user = session();
    }
    if (!user) {
      return ['site.view'];
    }
    return permissions[user.role] || [];
  }

  async function login(email, password) {
    var normalized = String(email || '').trim().toLowerCase();
    var users = ensureUsers();
    var user = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === normalized) {
        user = users[i];
        break;
      }
    }

    var hash = await hashPassword(password || '');
    if (!user || user.passwordHash !== hash) {
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' };
    }

    var nextUser = publicUser(user);
    RihlaStorage.set(storage.session, nextUser);
    return { ok: true, user: nextUser };
  }

  async function register(data) {
    var normalized = String(data.email || '').trim().toLowerCase();
    var list = ensureUsers();

    for (var i = 0; i < list.length; i++) {
      if (list[i].email === normalized) {
        return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
      }
    }

    var user = {
      id: 'usr-' + Date.now().toString(36),
      name: String(data.name || '').trim(),
      email: normalized,
      phone: String(data.phone || '').trim(),
      role: roles.customer,
      passwordHash: await hashPassword(data.password)
    };
    list.push(user);
    RihlaStorage.set(storage.users, list);

    var nextUser = publicUser(user);
    RihlaStorage.set(storage.session, nextUser);
    return { ok: true, user: nextUser };
  }

  function updateProfile(data) {
    var current = session();
    if (!current) {
      return { ok: false, error: 'Connectez-vous pour modifier votre compte.' };
    }

    var list = ensureUsers();
    var user = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === current.id) {
        user = list[i];
        break;
      }
    }
    if (!user) {
      return { ok: false, error: 'Compte introuvable.' };
    }

    user.name = String(data.name || '').trim();
    user.phone = String(data.phone || '').trim();
    RihlaStorage.set(storage.users, list);
    RihlaStorage.set(storage.session, publicUser(user));
    return { ok: true, user: publicUser(user) };
  }

  function listCustomers() {
    if (!can('customers.manage')) {
      return [];
    }
    var users = ensureUsers();
    var customers = [];
    for (var i = 0; i < users.length; i++) {
      if (users[i].role === roles.customer) {
        customers.push(publicUser(users[i]));
      }
    }
    return customers;
  }

  function findUser(id) {
    var users = ensureUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === id) {
        return users[i];
      }
    }
    return null;
  }

  function getCustomer(id) {
    if (!can('customers.manage')) {
      return null;
    }
    var user = findUser(id);
    if (!user || user.role !== roles.customer) {
      return null;
    }
    return publicUser(user);
  }

  async function createCustomer(data) {
    if (!can('customers.manage')) {
      return { ok: false, error: 'Action réservée à l’administrateur.' };
    }
    var normalized = String(data.email || '').trim().toLowerCase();
    var list = ensureUsers();
    for (var i = 0; i < list.length; i++) {
      if (list[i].email === normalized) {
        return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
      }
    }
    var user = {
      id: 'usr-' + Date.now().toString(36),
      name: String(data.name || '').trim(),
      email: normalized,
      phone: String(data.phone || '').trim(),
      role: roles.customer,
      passwordHash: await hashPassword(data.password)
    };
    list.push(user);
    RihlaStorage.set(storage.users, list);
    return { ok: true, user: publicUser(user) };
  }

  async function updateCustomer(id, data) {
    if (!can('customers.manage')) {
      return { ok: false, error: 'Action réservée à l’administrateur.' };
    }
    var list = ensureUsers();
    var user = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        user = list[i];
        break;
      }
    }
    if (!user || user.role !== roles.customer) {
      return { ok: false, error: 'Client introuvable.' };
    }
    var normalized = String(data.email || '').trim().toLowerCase();
    for (var j = 0; j < list.length; j++) {
      if (list[j].email === normalized && list[j].id !== id) {
        return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
      }
    }
    user.name = String(data.name || '').trim();
    user.email = normalized;
    user.phone = String(data.phone || '').trim();
    user.role = roles.customer;
    if (data.password) {
      user.passwordHash = await hashPassword(data.password);
    }
    RihlaStorage.set(storage.users, list);
    return { ok: true, user: publicUser(user) };
  }

  function deleteCustomer(id) {
    if (!can('customers.manage')) {
      return { ok: false, error: 'Action réservée à l’administrateur.' };
    }
    var current = session();
    if (current && current.id === id) {
      return { ok: false, error: 'Impossible de supprimer votre propre compte.' };
    }
    var list = ensureUsers();
    var next = [];
    var found = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id && list[i].role === roles.customer) {
        found = true;
      } else {
        next.push(list[i]);
      }
    }
    if (!found) {
      return { ok: false, error: 'Client introuvable.' };
    }
    RihlaStorage.set(storage.users, next);
    return { ok: true };
  }

  function logout() {
    RihlaStorage.remove(storage.session);
  }

  function currentPath() {
    return decodeURIComponent(location.pathname).replace(/\\/g, '/');
  }

  function appPath() {
    var path = currentPath();
    var marker = '/pages/';
    var index = path.toLowerCase().lastIndexOf(marker);
    if (index === -1) {
      var parts = path.split('/');
      return parts[parts.length - 1] || 'index.html';
    }
    return 'pages/' + path.slice(index + marker.length);
  }

  function rootPrefix() {
    var path = appPath();
    if (path.indexOf('pages/') !== 0) {
      return '';
    }
    var depth = path.split('/').length - 1;
    var prefix = '';
    for (var i = 0; i < depth; i++) {
      prefix += '../';
    }
    return prefix;
  }

  function pageBase() {
    var path = currentPath();
    if (/\/pages\/[^/]+\/[^/]+\.html$/i.test(path)) {
      return '../';
    }
    return '';
  }

  function homeFor(user) {
    if (user === undefined) {
      user = session();
    }
    var prefix = rootPrefix();
    if (!user) {
      return prefix + 'index.html';
    }
    if (user.role === roles.admin) {
      return prefix + 'pages/dashboard.html';
    }
    return prefix + 'pages/account.html';
  }

  function sectionFromPath(path) {
    if (/pages\/account\.html$/.test(path)) {
      return 'account';
    }
    if (/pages\/dashboard\.html$/.test(path)) {
      return 'dashboard';
    }
    var match = path.match(/pages\/(cars|customers|bookings|payments|agencies|categories)\//);
    if (match) {
      return match[1];
    }
    return null;
  }

  function safeNext(next, user) {
    if (!next || typeof next !== 'string') {
      return null;
    }

    var path = next.trim();
    try {
      path = decodeURIComponent(path);
    } catch (error) {
      return null;
    }

    if (path.indexOf('\\') !== -1 || path.indexOf('://') !== -1 || path.indexOf('//') === 0 || path.indexOf('..') !== -1) {
      return null;
    }

    var isAccountPage = /^pages\/(account|dashboard)\.html$/.test(path);
    var isAdminPage = /^pages\/(cars|customers|bookings|payments|agencies|categories)\/(index|add|edit|details)\.html$/.test(path);
    if (!isAccountPage && !isAdminPage) {
      return null;
    }

    var section = sectionFromPath(path);
    if (!section || !can(sections[section], user)) {
      return null;
    }
    return path;
  }

  function setFlash(message) {
    sessionStorage.setItem(storage.flash, message);
  }

  function takeFlash() {
    var message = sessionStorage.getItem(storage.flash);
    sessionStorage.removeItem(storage.flash);
    return message;
  }

  return {
    roles: roles,
    sections: sections,
    ensureUsers: ensureUsers,
    session: session,
    can: can,
    permissionsFor: permissionsFor,
    login: login,
    register: register,
    updateProfile: updateProfile,
    listCustomers: listCustomers,
    getCustomer: getCustomer,
    createCustomer: createCustomer,
    updateCustomer: updateCustomer,
    deleteCustomer: deleteCustomer,
    logout: logout,
    appPath: appPath,
    rootPrefix: rootPrefix,
    pageBase: pageBase,
    homeFor: homeFor,
    sectionFromPath: sectionFromPath,
    safeNext: safeNext,
    setFlash: setFlash,
    takeFlash: takeFlash
  };
})();
