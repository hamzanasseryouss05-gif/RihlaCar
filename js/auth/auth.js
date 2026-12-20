const RihlaAuth = (() => {
  const { storage, seedVersion, roles, permissions, sections, seedUsers } = RihlaConfig;

  function ensureUsers() {
    const list = RihlaStorage.get(storage.users, []);
    let changed = list.length === 0;
    const byEmail = new Map(list.map((user) => [user.email, user]));

    seedUsers.forEach((seed) => {
      const existing = byEmail.get(seed.email);
      if (!existing) {
        list.push({ ...seed, seedVersion });
        changed = true;
        return;
      }
      if (existing.seedVersion !== seedVersion) {
        existing.passwordHash = seed.passwordHash;
        existing.role = seed.role;
        existing.seedVersion = seedVersion;
        changed = true;
      }
    });

    if (changed) RihlaStorage.set(storage.users, list);
    return list;
  }

  async function hashPassword(password) {
    const payload = `rihlacar:${password}`;
    if (globalThis.crypto?.subtle && globalThis.isSecureContext) {
      const data = new TextEncoder().encode(payload);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return [...new Uint8Array(buf)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    }
    return sha256Fallback(payload);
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
    const saved = RihlaStorage.get(storage.session, null);
    if (!saved?.id || !saved.email || !saved.role) return null;
    const user = ensureUsers().find((item) => item.id === saved.id && item.email === saved.email);
    if (!user || user.role !== saved.role || !permissions[user.role]) {
      RihlaStorage.remove(storage.session);
      return null;
    }
    return publicUser(user);
  }

  function can(permission, user = session()) {
    if (permission === 'site.view') return true;
    if (!user) return false;
    return (permissions[user.role] || []).includes(permission);
  }

  function permissionsFor(user = session()) {
    if (!user) return ['site.view'];
    return permissions[user.role] || [];
  }

  async function login(email, password) {
    const normalized = String(email || '').trim().toLowerCase();
    const user = ensureUsers().find((item) => item.email === normalized);
    const hash = await hashPassword(password || '');
    if (!user || user.passwordHash !== hash) {
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' };
    }
    const nextUser = publicUser(user);
    RihlaStorage.set(storage.session, nextUser);
    return { ok: true, user: nextUser };
  }

  async function register({ name, email, phone, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    const list = ensureUsers();
    if (list.some((item) => item.email === normalized)) {
      return { ok: false, error: 'Un compte existe déjà avec cet e-mail.' };
    }
    const user = {
      id: `usr-${Date.now().toString(36)}`,
      name: String(name || '').trim(),
      email: normalized,
      phone: String(phone || '').trim(),
      role: roles.customer,
      passwordHash: await hashPassword(password)
    };
    list.push(user);
    RihlaStorage.set(storage.users, list);
    const nextUser = publicUser(user);
    RihlaStorage.set(storage.session, nextUser);
    return { ok: true, user: nextUser };
  }

  function updateProfile({ name, phone }) {
    const current = session();
    if (!current) return { ok: false, error: 'Connectez-vous pour modifier votre compte.' };
    const list = ensureUsers();
    const user = list.find((item) => item.id === current.id);
    if (!user) return { ok: false, error: 'Compte introuvable.' };
    user.name = String(name || '').trim();
    user.phone = String(phone || '').trim();
    RihlaStorage.set(storage.users, list);
    RihlaStorage.set(storage.session, publicUser(user));
    return { ok: true, user: publicUser(user) };
  }

  function listCustomers() {
    if (!can('customers.manage')) return [];
    return ensureUsers()
      .filter((user) => user.role === roles.customer)
      .map(publicUser);
  }

  function logout() {
    RihlaStorage.remove(storage.session);
  }

  function appPath() {
    const path = decodeURIComponent(location.pathname).replace(/\\/g, '/');
    const marker = '/pages/';
    const index = path.toLowerCase().lastIndexOf(marker);
    if (index === -1) return path.split('/').pop() || 'index.html';
    return `pages/${path.slice(index + marker.length)}`;
  }

  function rootPrefix() {
    const path = appPath();
    if (!path.startsWith('pages/')) return '';
    return '../'.repeat(path.split('/').length - 1);
  }

  function pageBase() {
    return /\/pages\/[^/]+\/[^/]+\.html$/i.test(decodeURIComponent(location.pathname).replace(/\\/g, '/')) ? '../' : '';
  }

  function homeFor(user = session()) {
    const prefix = rootPrefix();
    if (!user) return `${prefix}index.html`;
    return user.role === roles.admin ? `${prefix}pages/dashboard.html` : `${prefix}pages/account.html`;
  }

  function sectionFromPath(path) {
    if (/pages\/account\.html$/.test(path)) return 'account';
    if (/pages\/dashboard\.html$/.test(path)) return 'dashboard';
    const match = path.match(/pages\/(cars|customers|bookings|payments|agencies|categories)\//);
    return match ? match[1] : null;
  }

  function safeNext(next, user) {
    if (!next || typeof next !== 'string') return null;
    let path = next.trim();
    try {
      path = decodeURIComponent(path);
    } catch {
      return null;
    }
    if (path.includes('\\') || path.includes('://') || path.startsWith('//') || path.includes('..')) return null;
    const allowed = /^pages\/(account|dashboard)\.html$/.test(path)
      || /^pages\/(cars|customers|bookings|payments|agencies|categories)\/(index|add|edit|details)\.html$/.test(path);
    if (!allowed) return null;
    const section = sectionFromPath(path);
    if (!section || !can(sections[section], user)) return null;
    return path;
  }

  function setFlash(message) {
    sessionStorage.setItem(storage.flash, message);
  }

  function takeFlash() {
    const message = sessionStorage.getItem(storage.flash);
    sessionStorage.removeItem(storage.flash);
    return message;
  }

  return {
    roles,
    sections,
    ensureUsers,
    session,
    can,
    permissionsFor,
    login,
    register,
    updateProfile,
    listCustomers,
    logout,
    appPath,
    rootPrefix,
    pageBase,
    homeFor,
    sectionFromPath,
    safeNext,
    setFlash,
    takeFlash
  };
})();
