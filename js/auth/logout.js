document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-logout]');
  if (!button) return;
  event.preventDefault();
  RihlaAuth.logout();
  location.href = `${RihlaAuth.rootPrefix()}index.html`;
});
