// القائمة الجانبية وصفحات الإدارة (قائمة، إضافة، تعديل، تفاصيل)

var RihlaAdminShell = (function () {
  var links = [
    { section: 'dashboard', href: 'dashboard.html', label: 'Tableau de bord' },
    { section: 'cars', href: 'cars/index.html', label: 'Véhicules' },
    { section: 'customers', href: 'customers/index.html', label: 'Clients' },
    { section: 'bookings', href: 'bookings/index.html', label: 'Réservations' },
    { section: 'payments', href: 'payments/index.html', label: 'Paiements' },
    { section: 'agencies', href: 'agencies/index.html', label: 'Agences' },
    { section: 'categories', href: 'categories/index.html', label: 'Catégories' }
  ];

  var statusLabels = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    cancelled: 'Annulée',
    paid: 'Payé',
    refunded: 'Remboursé'
  };

  function queryId() {
    return new URLSearchParams(location.search).get('id');
  }

  function pathFor(section, page, id) {
    var url = RihlaAuth.pageBase() + section + '/' + page + '.html';
    if (id) {
      url += '?id=' + encodeURIComponent(id);
    }
    return url;
  }

  function storeFor(section) {
    if (section === 'cars') return RihlaStore.cars;
    if (section === 'categories') return RihlaStore.categories;
    if (section === 'agencies') return RihlaStore.agencies;
    if (section === 'bookings') return RihlaStore.bookings;
    if (section === 'payments') return RihlaStore.payments;
    return null;
  }

  function categoryName(id) {
    var item = RihlaStore.categories.byId(id);
    return item ? item.name : '—';
  }

  function agencyName(id) {
    var item = RihlaStore.agencies.byId(id);
    return item ? item.name : '—';
  }

  function customerName(id) {
    var customers = RihlaAuth.listCustomers();
    for (var i = 0; i < customers.length; i++) {
      if (customers[i].id === id) {
        return customers[i].name;
      }
    }
    return '—';
  }

  function bookingLabel(id) {
    var item = RihlaStore.bookings.byId(id);
    if (!item) {
      return '—';
    }
    return item.carLabel + ' · ' + item.start;
  }

  function statusText(value) {
    return statusLabels[value] || value || '—';
  }

  function fillSelect(select, items, valueKey, labelFn, selected) {
    for (var i = 0; i < items.length; i++) {
      var option = document.createElement('option');
      option.value = items[i][valueKey];
      option.textContent = labelFn(items[i]);
      if (String(items[i][valueKey]) === String(selected || '')) {
        option.selected = true;
      }
      select.appendChild(option);
    }
  }

  function mount(options) {
    var user = RihlaAuth.session();
    var base = RihlaAuth.pageBase();
    var root = RihlaAuth.rootPrefix();

    var shell = document.createElement('div');
    shell.className = 'admin-shell';
    shell.innerHTML =
      '<aside class="admin-side">' +
        '<a class="admin-brand" href="' + root + 'index.html">RihlaCar</a>' +
        '<p class="role-pill">Administrateur</p>' +
        '<nav aria-label="Administration"></nav>' +
        '<div class="admin-side-foot">' +
          '<a class="side-link" href="' + root + 'pages/account.html">Mon compte</a>' +
          '<button class="side-link" type="button" data-logout>Déconnexion</button>' +
        '</div>' +
      '</aside>' +
      '<div class="admin-main">' +
        '<header class="admin-top">' +
          '<div>' +
            '<p class="eyebrow-label">Espace administrateur</p>' +
            '<h1></h1>' +
          '</div>' +
          '<span class="who"></span>' +
        '</header>' +
        '<p class="flash" id="admin-flash" hidden></p>' +
        '<div id="admin-content"></div>' +
      '</div>';
    document.body.appendChild(shell);

    var nav = shell.querySelector('.admin-side nav');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (!RihlaAuth.can(RihlaConfig.sections[link.section], user)) {
        continue;
      }
      var anchor = document.createElement('a');
      anchor.href = base + link.href;
      anchor.textContent = link.label;
      if (link.section === options.section) {
        anchor.setAttribute('aria-current', 'page');
      }
      nav.appendChild(anchor);
    }

    shell.querySelector('h1').textContent = options.title;
    shell.querySelector('.who').textContent = user.name;

    var flash = shell.querySelector('#admin-flash');
    var message = RihlaAuth.takeFlash();
    if (message) {
      flash.textContent = message;
      flash.className = 'flash flash-ok';
      flash.hidden = false;
    }
    return shell.querySelector('#admin-content');
  }

  function showError(content, text) {
    var p = document.createElement('p');
    p.className = 'form-error';
    p.textContent = text;
    content.appendChild(p);
  }

  function addToolbar(content, section) {
    var bar = document.createElement('div');
    bar.className = 'toolbar';
    var add = document.createElement('a');
    add.className = 'primary-button';
    add.href = pathFor(section, 'add');
    add.textContent = 'Ajouter';
    bar.appendChild(add);
    content.appendChild(bar);
  }

  function actionCell(section, id) {
    var wrap = document.createElement('div');
    wrap.className = 'row-actions';
    var view = document.createElement('a');
    view.href = pathFor(section, 'details', id);
    view.textContent = 'Voir';
    var edit = document.createElement('a');
    edit.href = pathFor(section, 'edit', id);
    edit.textContent = 'Modifier';
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'link-button danger';
    del.textContent = 'Supprimer';
    del.addEventListener('click', function () {
      removeRecord(section, id, pathFor(section, 'index'));
    });
    wrap.appendChild(view);
    wrap.appendChild(edit);
    wrap.appendChild(del);
    return wrap;
  }

  function removeRecord(section, id, redirect) {
    if (!confirm('Supprimer cet élément ?')) {
      return;
    }
    if (section === 'customers') {
      var result = RihlaAuth.deleteCustomer(id);
      if (!result.ok) {
        alert(result.error);
        return;
      }
    } else {
      storeFor(section).remove(id);
    }
    RihlaAuth.setFlash('Élément supprimé.');
    location.href = redirect;
  }

  function renderTable(content, headers, rows) {
    var wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    if (rows.length === 0) {
      wrap.innerHTML = '<p>Aucun élément pour le moment.</p>';
      content.appendChild(wrap);
      return;
    }
    var table = document.createElement('table');
    var head = document.createElement('thead');
    var headRow = document.createElement('tr');
    for (var h = 0; h < headers.length; h++) {
      var th = document.createElement('th');
      th.textContent = headers[h];
      headRow.appendChild(th);
    }
    head.appendChild(headRow);
    table.appendChild(head);
    var body = document.createElement('tbody');
    for (var r = 0; r < rows.length; r++) {
      body.appendChild(rows[r]);
    }
    table.appendChild(body);
    wrap.appendChild(table);
    content.appendChild(wrap);
  }

  function textRow(values, section, id) {
    var row = document.createElement('tr');
    for (var i = 0; i < values.length; i++) {
      var td = document.createElement('td');
      td.textContent = values[i];
      row.appendChild(td);
    }
    var actions = document.createElement('td');
    actions.appendChild(actionCell(section, id));
    row.appendChild(actions);
    return row;
  }

  function renderList(content, section) {
    var panel = document.createElement('section');
    panel.className = 'panel';
    addToolbar(panel, section);

    if (section === 'customers') {
      var customers = RihlaAuth.listCustomers();
      var customerRows = [];
      for (var i = 0; i < customers.length; i++) {
        var c = customers[i];
        customerRows.push(textRow([c.name, c.email, c.phone || '—'], section, c.id));
      }
      renderTable(panel, ['Nom', 'E-mail', 'Téléphone', 'Actions'], customerRows);
    }

    if (section === 'cars') {
      var carList = RihlaStore.cars.all();
      var carRows = [];
      for (var a = 0; a < carList.length; a++) {
        var car = carList[a];
        carRows.push(textRow([
          RihlaStore.carLabel(car),
          categoryName(car.categoryId),
          car.price + ' DH',
          car.available === false ? 'Non' : 'Oui'
        ], section, car.id));
      }
      renderTable(panel, ['Véhicule', 'Catégorie', 'Prix / jour', 'Disponible', 'Actions'], carRows);
    }

    if (section === 'categories') {
      var cats = RihlaStore.categories.all();
      var catRows = [];
      for (var b = 0; b < cats.length; b++) {
        catRows.push(textRow([cats[b].name, cats[b].description || '—'], section, cats[b].id));
      }
      renderTable(panel, ['Nom', 'Description', 'Actions'], catRows);
    }

    if (section === 'agencies') {
      var ags = RihlaStore.agencies.all();
      var agRows = [];
      for (var d = 0; d < ags.length; d++) {
        agRows.push(textRow([ags[d].name, ags[d].city, ags[d].phone || '—'], section, ags[d].id));
      }
      renderTable(panel, ['Agence', 'Ville', 'Téléphone', 'Actions'], agRows);
    }

    if (section === 'bookings') {
      var bks = RihlaStore.bookings.all();
      var bkRows = [];
      for (var e = 0; e < bks.length; e++) {
        var bk = bks[e];
        bkRows.push(textRow([
          bk.customerName || customerName(bk.customerId),
          bk.carLabel,
          bk.start + ' → ' + bk.end,
          statusText(bk.status),
          bk.amount + ' DH'
        ], section, bk.id));
      }
      renderTable(panel, ['Client', 'Voiture', 'Dates', 'Statut', 'Montant', 'Actions'], bkRows);
    }

    if (section === 'payments') {
      var pays = RihlaStore.payments.all();
      var payRows = [];
      for (var f = 0; f < pays.length; f++) {
        var pay = pays[f];
        payRows.push(textRow([
          bookingLabel(pay.bookingId),
          pay.amount + ' DH',
          pay.method,
          statusText(pay.status),
          pay.date
        ], section, pay.id));
      }
      renderTable(panel, ['Réservation', 'Montant', 'Méthode', 'Statut', 'Date', 'Actions'], payRows);
    }

    content.appendChild(panel);
  }

  function addField(form, labelText, input) {
    var label = document.createElement('label');
    label.appendChild(document.createTextNode(labelText));
    label.appendChild(input);
    form.appendChild(label);
  }

  function inputEl(name, type, value) {
    var input = document.createElement('input');
    input.name = name;
    input.type = type || 'text';
    if (value != null && value !== '') {
      input.value = value;
    }
    return input;
  }

  function selectEl(name) {
    var select = document.createElement('select');
    select.name = name;
    select.required = true;
    var empty = document.createElement('option');
    empty.value = '';
    empty.textContent = 'Choisir';
    select.appendChild(empty);
    return select;
  }

  function renderForm(content, section, id) {
    var panel = document.createElement('section');
    panel.className = 'panel';
    var title = document.createElement('h2');
    title.textContent = id ? 'Modifier' : 'Ajouter';
    panel.appendChild(title);

    var error = document.createElement('p');
    error.className = 'form-error';
    error.hidden = true;
    panel.appendChild(error);

    var form = document.createElement('form');
    var record = null;

    if (section === 'customers') {
      if (id) {
        record = RihlaAuth.getCustomer(id);
        if (!record) {
          showError(content, 'Client introuvable.');
          return;
        }
      }
      addField(form, 'Nom', inputEl('name', 'text', record ? record.name : ''));
      addField(form, 'E-mail', inputEl('email', 'email', record ? record.email : ''));
      addField(form, 'Téléphone', inputEl('phone', 'tel', record ? record.phone : ''));
      var password = inputEl('password', 'password', '');
      password.placeholder = id ? 'Laisser vide pour ne pas changer' : '';
      if (!id) {
        password.required = true;
      }
      addField(form, 'Mot de passe', password);
    }

    if (section === 'cars') {
      record = id ? RihlaStore.cars.byId(id) : {};
      if (id && !record) {
        showError(content, 'Véhicule introuvable.');
        return;
      }
      addField(form, 'Marque', inputEl('make', 'text', record.make || ''));
      addField(form, 'Modèle', inputEl('model', 'text', record.model || ''));
      addField(form, 'Année', inputEl('year', 'number', record.year || ''));
      addField(form, 'Description', inputEl('note', 'text', record.note || ''));
      addField(form, 'Prix par jour (DH)', inputEl('price', 'number', record.price || 500));
      var catSelect = selectEl('categoryId');
      fillSelect(catSelect, RihlaStore.categories.all(), 'id', function (item) { return item.name; }, record.categoryId);
      addField(form, 'Catégorie', catSelect);
      var agSelect = selectEl('agencyId');
      fillSelect(agSelect, RihlaStore.agencies.all(), 'id', function (item) { return item.name; }, record.agencyId);
      addField(form, 'Agence', agSelect);
      var avail = document.createElement('select');
      avail.name = 'available';
      avail.innerHTML = '<option value="true">Oui</option><option value="false">Non</option>';
      avail.value = record.available === false ? 'false' : 'true';
      addField(form, 'Disponible', avail);
    }

    if (section === 'categories') {
      record = id ? RihlaStore.categories.byId(id) : {};
      if (id && !record) {
        showError(content, 'Catégorie introuvable.');
        return;
      }
      addField(form, 'Nom', inputEl('name', 'text', record.name || ''));
      addField(form, 'Description', inputEl('description', 'text', record.description || ''));
    }

    if (section === 'agencies') {
      record = id ? RihlaStore.agencies.byId(id) : {};
      if (id && !record) {
        showError(content, 'Agence introuvable.');
        return;
      }
      addField(form, 'Nom', inputEl('name', 'text', record.name || ''));
      addField(form, 'Ville', inputEl('city', 'text', record.city || ''));
      addField(form, 'Téléphone', inputEl('phone', 'tel', record.phone || ''));
    }

    if (section === 'bookings') {
      record = id ? RihlaStore.bookings.byId(id) : {};
      if (id && !record) {
        showError(content, 'Réservation introuvable.');
        return;
      }
      var clientSelect = selectEl('customerId');
      fillSelect(clientSelect, RihlaAuth.listCustomers(), 'id', function (item) { return item.name + ' · ' + item.email; }, record.customerId);
      addField(form, 'Client', clientSelect);
      var carSelect = selectEl('carId');
      fillSelect(carSelect, RihlaStore.cars.all(), 'id', RihlaStore.carLabel, record.carId);
      addField(form, 'Voiture', carSelect);
      addField(form, 'Départ', inputEl('start', 'date', record.start || ''));
      addField(form, 'Retour', inputEl('end', 'date', record.end || ''));
      var st = selectEl('status');
      st.innerHTML = '';
      fillSelect(st, [
        { id: 'pending', name: 'En attente' },
        { id: 'confirmed', name: 'Confirmée' },
        { id: 'cancelled', name: 'Annulée' }
      ], 'id', function (item) { return item.name; }, record.status || 'pending');
      addField(form, 'Statut', st);
    }

    if (section === 'payments') {
      record = id ? RihlaStore.payments.byId(id) : {};
      if (id && !record) {
        showError(content, 'Paiement introuvable.');
        return;
      }
      var bkSelect = selectEl('bookingId');
      fillSelect(bkSelect, RihlaStore.bookings.all(), 'id', function (item) {
        return item.carLabel + ' · ' + item.customerName + ' · ' + item.start;
      }, record.bookingId);
      addField(form, 'Réservation', bkSelect);
      addField(form, 'Montant (DH)', inputEl('amount', 'number', record.amount || ''));
      var method = selectEl('method');
      method.innerHTML = '';
      fillSelect(method, [
        { id: 'Carte', name: 'Carte' },
        { id: 'Espèces', name: 'Espèces' },
        { id: 'Virement', name: 'Virement' }
      ], 'id', function (item) { return item.name; }, record.method || 'Carte');
      addField(form, 'Méthode', method);
      var payStatus = selectEl('status');
      payStatus.innerHTML = '';
      fillSelect(payStatus, [
        { id: 'pending', name: 'En attente' },
        { id: 'paid', name: 'Payé' },
        { id: 'refunded', name: 'Remboursé' }
      ], 'id', function (item) { return item.name; }, record.status || 'pending');
      addField(form, 'Statut', payStatus);
      addField(form, 'Date', inputEl('date', 'date', record.date || ''));
    }

    var actions = document.createElement('div');
    actions.className = 'form-actions';
    var save = document.createElement('button');
    save.className = 'primary-button';
    save.type = 'submit';
    save.textContent = 'Enregistrer';
    var back = document.createElement('a');
    back.className = 'ghost-button';
    back.href = pathFor(section, 'index');
    back.textContent = 'Annuler';
    actions.appendChild(save);
    actions.appendChild(back);
    form.appendChild(actions);
    panel.appendChild(form);
    content.appendChild(panel);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      error.hidden = true;
      saveRecord(section, id, form, error);
    });
  }

  function saveRecord(section, id, form, error) {
    function fail(message) {
      error.textContent = message;
      error.hidden = false;
    }

    if (section === 'customers') {
      if (!form.name.value.trim() || form.name.value.trim().length < 2) {
        fail('Indiquez un nom de 2 à 60 caractères.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) {
        fail('Indiquez un e-mail valide.');
        return;
      }
      if (!id && !form.password.value) {
        fail('Indiquez un mot de passe.');
        return;
      }
      var payload = {
        name: form.name.value,
        email: form.email.value,
        phone: form.phone.value,
        password: form.password.value
      };
      var job = id ? RihlaAuth.updateCustomer(id, payload) : RihlaAuth.createCustomer(payload);
      Promise.resolve(job).then(function (result) {
        if (!result.ok) {
          fail(result.error);
          return;
        }
        RihlaAuth.setFlash('Client enregistré.');
        location.href = pathFor('customers', 'index');
      });
      return;
    }

    if (section === 'cars') {
      if (!form.make.value.trim() || !form.model.value.trim()) {
        fail('Indiquez la marque et le modèle.');
        return;
      }
      var carData = {
        make: form.make.value.trim(),
        model: form.model.value.trim(),
        year: form.year.value.trim(),
        note: form.note.value.trim(),
        price: Number(form.price.value) || 0,
        categoryId: form.categoryId.value,
        agencyId: form.agencyId.value,
        available: form.available.value === 'true'
      };
      if (id) {
        RihlaStore.cars.update(id, carData);
      } else {
        carData.id = RihlaStore.newId('car');
        RihlaStore.cars.add(carData);
      }
    }

    if (section === 'categories') {
      if (!form.name.value.trim()) {
        fail('Indiquez un nom.');
        return;
      }
      var catData = { name: form.name.value.trim(), description: form.description.value.trim() };
      if (id) {
        RihlaStore.categories.update(id, catData);
      } else {
        catData.id = RihlaStore.newId('cat');
        RihlaStore.categories.add(catData);
      }
    }

    if (section === 'agencies') {
      if (!form.name.value.trim()) {
        fail('Indiquez un nom.');
        return;
      }
      var agData = {
        name: form.name.value.trim(),
        city: form.city.value.trim(),
        phone: form.phone.value.trim()
      };
      if (id) {
        RihlaStore.agencies.update(id, agData);
      } else {
        agData.id = RihlaStore.newId('ag');
        RihlaStore.agencies.add(agData);
      }
    }

    if (section === 'bookings') {
      if (!form.customerId.value || !form.carId.value || !form.start.value || !form.end.value) {
        fail('Complétez le client, la voiture et les dates.');
        return;
      }
      if (form.end.value < form.start.value) {
        fail('La date de retour doit être après le départ.');
        return;
      }
      var customer = RihlaAuth.getCustomer(form.customerId.value);
      var car = RihlaStore.cars.byId(form.carId.value);
      if (id) {
        var days = RihlaStore.daysBetween(form.start.value, form.end.value);
        RihlaStore.bookings.update(id, {
          customerId: form.customerId.value,
          customerName: customer ? customer.name : '',
          carId: form.carId.value,
          carLabel: RihlaStore.carLabel(car),
          start: form.start.value,
          end: form.end.value,
          status: form.status.value,
          amount: car ? Number(car.price) * days : 0
        });
      } else {
        RihlaStore.addBooking({
          customerId: form.customerId.value,
          customerName: customer ? customer.name : '',
          carId: form.carId.value,
          carLabel: RihlaStore.carLabel(car),
          start: form.start.value,
          end: form.end.value,
          status: form.status.value
        });
      }
    }

    if (section === 'payments') {
      if (!form.bookingId.value || !form.amount.value) {
        fail('Indiquez la réservation et le montant.');
        return;
      }
      var payData = {
        bookingId: form.bookingId.value,
        amount: Number(form.amount.value) || 0,
        method: form.method.value,
        status: form.status.value,
        date: form.date.value
      };
      if (id) {
        RihlaStore.payments.update(id, payData);
      } else {
        payData.id = RihlaStore.newId('pay');
        RihlaStore.payments.add(payData);
      }
    }

    RihlaAuth.setFlash('Enregistrement réussi.');
    location.href = pathFor(section, 'index');
  }

  function detailsList(pairs) {
    var dl = document.createElement('dl');
    dl.className = 'details-list';
    for (var i = 0; i < pairs.length; i++) {
      var dt = document.createElement('dt');
      dt.textContent = pairs[i][0];
      var dd = document.createElement('dd');
      dd.textContent = pairs[i][1];
      dl.appendChild(dt);
      dl.appendChild(dd);
    }
    return dl;
  }

  function renderDetails(content, section, id) {
    var panel = document.createElement('section');
    panel.className = 'panel';
    var title = document.createElement('h2');
    title.textContent = 'Détails';
    panel.appendChild(title);

    var record = null;
    var pairs = [];

    if (section === 'customers') {
      record = RihlaAuth.getCustomer(id);
      if (record) {
        pairs = [['Nom', record.name], ['E-mail', record.email], ['Téléphone', record.phone || '—'], ['Rôle', 'Client']];
      }
    }
    if (section === 'cars') {
      record = RihlaStore.cars.byId(id);
      if (record) {
        pairs = [
          ['Véhicule', RihlaStore.carLabel(record)],
          ['Description', record.note || '—'],
          ['Catégorie', categoryName(record.categoryId)],
          ['Agence', agencyName(record.agencyId)],
          ['Prix / jour', record.price + ' DH'],
          ['Disponible', record.available === false ? 'Non' : 'Oui']
        ];
      }
    }
    if (section === 'categories') {
      record = RihlaStore.categories.byId(id);
      if (record) {
        pairs = [['Nom', record.name], ['Description', record.description || '—']];
      }
    }
    if (section === 'agencies') {
      record = RihlaStore.agencies.byId(id);
      if (record) {
        pairs = [['Nom', record.name], ['Ville', record.city || '—'], ['Téléphone', record.phone || '—']];
      }
    }
    if (section === 'bookings') {
      record = RihlaStore.bookings.byId(id);
      if (record) {
        pairs = [
          ['Client', record.customerName || customerName(record.customerId)],
          ['Voiture', record.carLabel],
          ['Départ', record.start],
          ['Retour', record.end],
          ['Statut', statusText(record.status)],
          ['Montant', record.amount + ' DH']
        ];
      }
    }
    if (section === 'payments') {
      record = RihlaStore.payments.byId(id);
      if (record) {
        pairs = [
          ['Réservation', bookingLabel(record.bookingId)],
          ['Montant', record.amount + ' DH'],
          ['Méthode', record.method],
          ['Statut', statusText(record.status)],
          ['Date', record.date || '—']
        ];
      }
    }

    if (!record) {
      showError(content, 'Élément introuvable.');
      return;
    }

    panel.appendChild(detailsList(pairs));
    var actions = document.createElement('div');
    actions.className = 'form-actions';
    var edit = document.createElement('a');
    edit.className = 'primary-button';
    edit.href = pathFor(section, 'edit', id);
    edit.textContent = 'Modifier';
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'ghost-button danger';
    del.textContent = 'Supprimer';
    del.addEventListener('click', function () {
      removeRecord(section, id, pathFor(section, 'index'));
    });
    var back = document.createElement('a');
    back.className = 'text-link';
    back.href = pathFor(section, 'index');
    back.textContent = 'Retour à la liste';
    actions.appendChild(edit);
    actions.appendChild(del);
    actions.appendChild(back);
    panel.appendChild(actions);
    content.appendChild(panel);
  }

  function mountSection(options) {
    var content = mount(options);
    var id = queryId();
    if (options.action === 'Liste') {
      renderList(content, options.section);
      return;
    }
    if (options.action === 'Ajouter') {
      renderForm(content, options.section, null);
      return;
    }
    if (options.action === 'Modifier') {
      if (!id) {
        showError(content, 'Aucun identifiant fourni.');
        return;
      }
      renderForm(content, options.section, id);
      return;
    }
    if (options.action === 'Détails') {
      if (!id) {
        showError(content, 'Aucun identifiant fourni.');
        return;
      }
      renderDetails(content, options.section, id);
    }
  }

  function mountDashboard() {
    var user = RihlaAuth.session();
    var content = mount({ section: 'dashboard', title: 'Tableau de bord' });
    var customers = RihlaAuth.listCustomers();
    var carList = RihlaStore.cars.all();
    var bookingList = RihlaStore.bookings.all();
    var paymentList = RihlaStore.payments.all();

    content.innerHTML =
      '<section class="stat-grid">' +
        '<article><span>Véhicules</span><strong></strong></article>' +
        '<article><span>Clients</span><strong></strong></article>' +
        '<article><span>Réservations</span><strong></strong></article>' +
        '<article><span>Paiements</span><strong></strong></article>' +
      '</section>' +
      '<section class="panel">' +
        '<h2>Dernières réservations</h2>' +
        '<div class="table-wrap" id="dash-bookings"></div>' +
      '</section>' +
      '<section class="module-grid"></section>';

    var stats = content.querySelectorAll('.stat-grid strong');
    stats[0].textContent = String(carList.length);
    stats[1].textContent = String(customers.length);
    stats[2].textContent = String(bookingList.length);
    stats[3].textContent = String(paymentList.length);

    var wrap = content.querySelector('#dash-bookings');
    if (bookingList.length === 0) {
      wrap.innerHTML = '<p>Aucune réservation pour le moment.</p>';
    } else {
      var table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Client</th><th>Voiture</th><th>Dates</th><th>Statut</th></tr></thead>';
      var body = document.createElement('tbody');
      var start = Math.max(0, bookingList.length - 5);
      for (var i = bookingList.length - 1; i >= start; i--) {
        var bk = bookingList[i];
        var row = document.createElement('tr');
        var vals = [bk.customerName, bk.carLabel, bk.start + ' → ' + bk.end, statusText(bk.status)];
        for (var v = 0; v < vals.length; v++) {
          var cell = document.createElement('td');
          cell.textContent = vals[v];
          row.appendChild(cell);
        }
        body.appendChild(row);
      }
      table.appendChild(body);
      wrap.appendChild(table);
    }

    var modules = content.querySelector('.module-grid');
    for (var m = 0; m < links.length; m++) {
      var link = links[m];
      if (link.section === 'dashboard') {
        continue;
      }
      if (!RihlaAuth.can(RihlaConfig.sections[link.section], user)) {
        continue;
      }
      var card = document.createElement('a');
      card.className = 'module-card';
      card.href = RihlaAuth.pageBase() + link.href;
      card.innerHTML = '<strong></strong><span>Ouvrir la gestion</span>';
      card.querySelector('strong').textContent = link.label;
      modules.appendChild(card);
    }
  }

  return {
    mountSection: mountSection,
    mountDashboard: mountDashboard
  };
})();
