// زر تسجيل الخروج في أي صفحة

document.addEventListener('click', function (event) {
  var button = event.target.closest('[data-logout]');
  if (!button) {
    return;
  }
  event.preventDefault();
  RihlaAuth.logout();
  location.href = RihlaAuth.rootPrefix() + 'index.html';
});
