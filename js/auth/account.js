(() => {
  const user = RihlaAuth.session();
  const flash = document.querySelector('#flash');
  const message = RihlaAuth.takeFlash();
  if (message) {
    flash.textContent = message;
    flash.hidden = false;
  }

  document.querySelector('#account-name').textContent = user.name;
  document.querySelector('#role-label').textContent = user.role === RihlaConfig.roles.admin ? 'Administrateur' : 'Client';
  document.querySelector('#profile-email').textContent = user.email;

  const form = document.querySelector('#profile-form');
  form.name.value = user.name;
  form.phone.value = user.phone;

  const adminLink = document.querySelector('#admin-link');
  if (RihlaAuth.can('admin.access', user)) adminLink.hidden = false;

  const list = document.querySelector('#permission-list');
  RihlaAuth.permissionsFor(user).forEach((permission) => {
    const item = document.createElement('li');
    item.textContent = RihlaConfig.permissionLabels[permission] || permission;
    list.appendChild(item);
  });

  const error = document.querySelector('#form-error');
  const saved = document.querySelector('#form-saved');
  form.addEventListener('submit', (event) => {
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
    const result = RihlaAuth.updateProfile({ name: form.name.value, phone: form.phone.value });
    if (!result.ok) {
      error.textContent = result.error;
      error.hidden = false;
      return;
    }
    document.querySelector('#account-name').textContent = result.user.name;
    saved.hidden = false;
  });
})();
