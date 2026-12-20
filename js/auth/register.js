(() => {
  const user = RihlaAuth.session();
  if (user) {
    location.replace(RihlaAuth.homeFor(user));
    return;
  }

  const form = document.querySelector('#register-form');
  const error = document.querySelector('#form-error');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    const data = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      password: form.password.value
    };

    if (!RihlaValidation.name(data.name)) {
      show('Indiquez un nom de 2 à 60 caractères.');
      return;
    }
    if (!RihlaValidation.email(data.email)) {
      show('Indiquez un e-mail valide.');
      return;
    }
    if (!RihlaValidation.phone(data.phone)) {
      show('Le téléphone doit contenir entre 8 et 20 chiffres.');
      return;
    }
    if (!RihlaValidation.password(data.password)) {
      show('Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.');
      return;
    }
    if (data.password !== form.confirm.value) {
      show('Les deux mots de passe ne correspondent pas.');
      return;
    }

    const result = await RihlaAuth.register(data);
    if (!result.ok) {
      show(result.error);
      return;
    }
    location.href = RihlaAuth.homeFor(result.user);
  });

  function show(message) {
    error.textContent = message;
    error.hidden = false;
  }
})();
