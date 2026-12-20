const RihlaAdminShell = (() => {
  const links = [
    { section: 'dashboard', href: 'dashboard.html', label: 'Tableau de bord' },
    { section: 'cars', href: 'cars/index.html', label: 'Véhicules' },
    { section: 'customers', href: 'customers/index.html', label: 'Clients' },
    { section: 'bookings', href: 'bookings/index.html', label: 'Réservations' },
    { section: 'payments', href: 'payments/index.html', label: 'Paiements' },
    { section: 'agencies', href: 'agencies/index.html', label: 'Agences' },
    { section: 'categories', href: 'categories/index.html', label: 'Catégories' }
  ];

  function mount(options) {
    const user = RihlaAuth.session();
    const base = RihlaAuth.pageBase();
    const root = RihlaAuth.rootPrefix();
    const shell = document.createElement('div');
    shell.className = 'admin-shell';
    shell.innerHTML = `
      <aside class="admin-side">
        <a class="admin-brand" href="${root}index.html">RihlaCar</a>
        <p class="role-pill">Administrateur</p>
        <nav aria-label="Administration"></nav>
        <div class="admin-side-foot">
          <a class="side-link" href="${root}pages/account.html">Mon compte</a>
          <button class="side-link" type="button" data-logout>Déconnexion</button>
        </div>
      </aside>
      <div class="admin-main">
        <header class="admin-top">
          <div>
            <p class="eyebrow-label">Espace administrateur</p>
            <h1></h1>
          </div>
          <span class="who"></span>
        </header>
        <p class="flash" id="admin-flash" hidden></p>
        <div id="admin-content"></div>
      </div>
    `;
    document.body.appendChild(shell);

    const nav = shell.querySelector('.admin-side nav');
    links.filter((link) => RihlaAuth.can(RihlaConfig.sections[link.section], user)).forEach((link) => {
      const anchor = document.createElement('a');
      anchor.href = base + link.href;
      anchor.textContent = link.label;
      if (link.section === options.section) anchor.setAttribute('aria-current', 'page');
      nav.appendChild(anchor);
    });

    shell.querySelector('h1').textContent = options.title;
    shell.querySelector('.who').textContent = user.name;
    const flash = shell.querySelector('#admin-flash');
    const message = RihlaAuth.takeFlash();
    if (message) {
      flash.textContent = message;
      flash.hidden = false;
    }
    return shell.querySelector('#admin-content');
  }

  function mountSection(options) {
    const content = mount(options);
    content.innerHTML = `
      <section class="panel">
        <h2></h2>
        <p>Cette section est réservée à l’administrateur. La gestion détaillée sera branchée ici.</p>
        <a class="text-link" href="">Retour à la liste</a>
      </section>
    `;
    content.querySelector('h2').textContent = options.action;
    const back = content.querySelector('.text-link');
    if (options.action === 'Liste') {
      back.hidden = true;
    } else {
      back.href = `${RihlaAuth.pageBase()}${options.section}/index.html`;
    }
  }

  function mountDashboard() {
    const content = mount({ section: 'dashboard', title: 'Tableau de bord' });
    const customers = RihlaAuth.listCustomers();
    content.innerHTML = `
      <section class="stat-grid">
        <article><span>Clients</span><strong></strong></article>
        <article><span>Votre rôle</span><strong>Admin</strong></article>
      </section>
      <section class="panel">
        <h2>Comptes clients</h2>
        <div class="table-wrap"></div>
      </section>
      <section class="module-grid"></section>
    `;
    content.querySelector('.stat-grid strong').textContent = String(customers.length);

    const tableWrap = content.querySelector('.table-wrap');
    if (!customers.length) {
      tableWrap.innerHTML = '<p>Aucun client pour le moment.</p>';
    } else {
      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Nom</th><th>E-mail</th><th>Téléphone</th></tr></thead>';
      const body = document.createElement('tbody');
      customers.forEach((customer) => {
        const row = document.createElement('tr');
        [customer.name, customer.email, customer.phone || '—'].forEach((value) => {
          const cell = document.createElement('td');
          cell.textContent = value;
          row.appendChild(cell);
        });
        body.appendChild(row);
      });
      table.appendChild(body);
      tableWrap.appendChild(table);
    }

    const modules = content.querySelector('.module-grid');
    links.filter((link) => link.section !== 'dashboard' && RihlaAuth.can(RihlaConfig.sections[link.section], user)).forEach((link) => {
      const card = document.createElement('a');
      card.className = 'module-card';
      card.href = RihlaAuth.pageBase() + link.href;
      card.innerHTML = `<strong></strong><span>Accès administrateur</span>`;
      card.querySelector('strong').textContent = link.label;
      modules.appendChild(card);
    });
  }

  return { mountSection, mountDashboard };
})();
