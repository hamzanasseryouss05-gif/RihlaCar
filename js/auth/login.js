(() => {
  const user = RihlaAuth.session();
  if (user) {
    const next = RihlaAuth.safeNext(new URLSearchParams(location.search).get('next'), user);
    location.replace(next || RihlaAuth.homeFor(user));
    return;
  }

  const form = document.querySelector('#login-form');
  const error = document.querySelector('#form-error');
  const email = document.querySelector('#email');
  const password = document.querySelector('#password');

  document.querySelectorAll('[data-fill]').forEach((button) => {
    button.addEventListener('click', () => {
      email.value = button.dataset.fill;
      password.value = button.dataset.password;
      email.focus();
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    const result = await RihlaAuth.login(email.value, password.value);
    if (!result.ok) {
      error.textContent = result.error;
      error.hidden = false;
      return;
    }
    const next = RihlaAuth.safeNext(new URLSearchParams(location.search).get('next'), result.user);
    location.href = next || RihlaAuth.homeFor(result.user);
  });
})();
