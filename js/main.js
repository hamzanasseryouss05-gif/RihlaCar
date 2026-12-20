const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

function setMenuOpen(isOpen) {
  siteNav.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 681px)').addEventListener('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });
}

const bookingDialog = document.querySelector('#booking-dialog');
const bookingForm = document.querySelector('#booking-form');
const bookingVehicle = document.querySelector('#booking-vehicle');
const bookingStart = document.querySelector('#booking-start');
const bookingEnd = document.querySelector('#booking-end');
const bookingSummary = document.querySelector('#booking-summary');
const summaryText = document.querySelector('#summary-text');

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function showBookingForm() {
  bookingForm.hidden = false;
  bookingSummary.hidden = true;
}

if (bookingDialog && bookingForm) {
  bookingStart.min = localDateString(new Date());
  bookingEnd.min = bookingStart.min;

  document.querySelector('#vehicle-grid')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-vehicle]');
    if (!button) return;
    bookingVehicle.value = button.dataset.vehicle;
    showBookingForm();
    bookingDialog.showModal();
  });

  bookingStart.addEventListener('change', () => {
    bookingEnd.min = bookingStart.value || bookingStart.min;
    if (bookingEnd.value && bookingEnd.value < bookingEnd.min) bookingEnd.value = '';
  });

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formatDate = (value) => new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date(`${value}T12:00:00`));
    summaryText.textContent = `${bookingVehicle.value} · Du ${formatDate(bookingStart.value)} au ${formatDate(bookingEnd.value)}.`;
    bookingForm.hidden = true;
    bookingSummary.hidden = false;
  });

  document.querySelector('.close-dialog').addEventListener('click', () => bookingDialog.close());
  document.querySelector('#edit-booking').addEventListener('click', showBookingForm);

  const plannerForm = document.querySelector('#planner-form');
  const plannerVehicle = document.querySelector('#planner-vehicle');
  const plannerStart = document.querySelector('#planner-start');
  const plannerEnd = document.querySelector('#planner-end');
  if (plannerForm) {
    plannerStart.min = bookingStart.min;
    plannerEnd.min = bookingStart.min;
    plannerStart.addEventListener('change', () => {
      plannerEnd.min = plannerStart.value || bookingStart.min;
      if (plannerEnd.value && plannerEnd.value < plannerEnd.min) plannerEnd.value = '';
    });
    plannerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      bookingVehicle.value = plannerVehicle.value;
      bookingStart.value = plannerStart.value;
      bookingEnd.min = plannerStart.value;
      bookingEnd.value = plannerEnd.value;
      showBookingForm();
      bookingDialog.showModal();
    });
  }
}
