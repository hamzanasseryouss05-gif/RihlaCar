// صفحة حساب المستخدم

(function () {
  var user = RihlaAuth.session();
  var flash = document.querySelector('#flash');
  var message = RihlaAuth.takeFlash();
  if (message) {
    flash.textContent = message;
    flash.hidden = false;
  }

  document.querySelector('#account-name').textContent = user.name;
  if (user.role === RihlaConfig.roles.admin) {
    document.querySelector('#role-label').textContent = 'Administrateur';
  } else {
    document.querySelector('#role-label').textContent = 'Client';
  }
  document.querySelector('#profile-email').textContent = user.email;

  var form = document.querySelector('#profile-form');
  form.name.value = user.name;
  form.phone.value = user.phone;

  if (RihlaAuth.can('admin.access', user)) {
    document.querySelector('#admin-link').hidden = false;
  }

  var draft = RihlaStore.takeDraft();
  if (draft && user.role === RihlaConfig.roles.customer) {
    RihlaStore.addBooking({
      customerId: user.id,
      customerName: user.name,
      carId: draft.carId,
      carLabel: draft.carLabel,
      start: draft.start,
      end: draft.end,
      status: 'pending'
    });
    flash.textContent = 'Votre réservation a été enregistrée.';
    flash.className = 'flash flash-ok';
    flash.hidden = false;
  }

  var bookingsPanel = document.querySelector('#bookings-panel');
  var bookingsBox = document.querySelector('#my-bookings');
  if (bookingsPanel && user.role !== RihlaConfig.roles.customer) {
    bookingsPanel.hidden = true;
  }
  if (bookingsBox && user.role === RihlaConfig.roles.customer) {
    var mine = RihlaStore.bookingsForCustomer(user.id);
    if (mine.length === 0) {
      bookingsBox.innerHTML = '<p>Aucune réservation pour le moment.</p>';
    } else {
      var table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Voiture</th><th>Dates</th><th>Statut</th><th>Montant</th></tr></thead>';
      var body = document.createElement('tbody');
      var labels = { pending: 'En attente', confirmed: 'Confirmée', cancelled: 'Annulée' };
      for (var b = 0; b < mine.length; b++) {
        var row = document.createElement('tr');
        var cells = [
          mine[b].carLabel,
          mine[b].start + ' → ' + mine[b].end,
          labels[mine[b].status] || mine[b].status,
          mine[b].amount + ' DH'
        ];
        for (var c = 0; c < cells.length; c++) {
          var td = document.createElement('td');
          td.textContent = cells[c];
          row.appendChild(td);
        }
        body.appendChild(row);
      }
      table.appendChild(body);
      bookingsBox.appendChild(table);
    }
  }

  var list = document.querySelector('#permission-list');
  var rights = RihlaAuth.permissionsFor(user);
  for (var i = 0; i < rights.length; i++) {
    var item = document.createElement('li');
    item.textContent = RihlaConfig.permissionLabels[rights[i]] || rights[i];
    list.appendChild(item);
  }

  var error = document.querySelector('#form-error');
  var saved = document.querySelector('#form-saved');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    error.hidden = true;
    saved.hidden = true;

    if (!RihlaValidation.name(form.name.value)) {
      error.textContent = 'Indiquez un nom de 2 à 60 caractères.';
      error.hidden = false;
      return;
    }
    if (!RihlaValidation.phone(form.phone.value)) {
      error.textContent = 'Le téléphone doit contenir entre 8 et 20 chiffres.';
      error.hidden = false;
      return;
    }

    var result = RihlaAuth.updateProfile({
      name: form.name.value,
      phone: form.phone.value
    });
    if (!result.ok) {
      error.textContent = result.error;
      error.hidden = false;
      return;
    }

    document.querySelector('#account-name').textContent = result.user.name;
    saved.hidden = false;
  });
})();
