// نموذج تسجيل الدخول

(function () {
  var user = RihlaAuth.session();
  if (user) {
    var savedNext = new URLSearchParams(location.search).get('next');
    var allowedNext = RihlaAuth.safeNext(savedNext, user);
    location.replace(allowedNext || RihlaAuth.homeFor(user));
    return;
  }

  var form = document.querySelector('#login-form');
  var error = document.querySelector('#form-error');
  var email = document.querySelector('#email');
  var password = document.querySelector('#password');

  var fillButtons = document.querySelectorAll('[data-fill]');
  for (var i = 0; i < fillButtons.length; i++) {
    fillButtons[i].addEventListener('click', function () {
      email.value = this.dataset.fill;
      password.value = this.dataset.password;
      email.focus();
    });
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    error.hidden = true;

    var result = await RihlaAuth.login(email.value, password.value);
    if (!result.ok) {
      error.textContent = result.error;
      error.hidden = false;
      return;
    }

    var next = new URLSearchParams(location.search).get('next');
    var safePage = RihlaAuth.safeNext(next, result.user);
    location.href = safePage || RihlaAuth.homeFor(result.user);
  });
})();
