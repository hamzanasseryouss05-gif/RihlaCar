// قائمة الهاتف ونافذة الحجز في الصفحة الرئيسية

var menuButton = document.querySelector('.menu-toggle');
var siteNav = document.querySelector('.site-nav');

function setMenuOpen(isOpen) {
  siteNav.classList.toggle('is-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) {
    menuButton.setAttribute('aria-label', 'Fermer le menu');
  } else {
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
  }
}

if (menuButton && siteNav) {
  menuButton.addEventListener('click', function () {
    var isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  siteNav.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    var menuIsOpen = menuButton.getAttribute('aria-expanded') === 'true';
    if (event.key === 'Escape' && menuIsOpen) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.matchMedia('(min-width: 681px)').addEventListener('change', function (event) {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
}

var bookingDialog = document.querySelector('#booking-dialog');
var bookingForm = document.querySelector('#booking-form');
var bookingVehicle = document.querySelector('#booking-vehicle');
var bookingStart = document.querySelector('#booking-start');
var bookingEnd = document.querySelector('#booking-end');
var bookingSummary = document.querySelector('#booking-summary');
var summaryText = document.querySelector('#summary-text');

function localDateString(date) {
  var year = date.getFullYear();
  var month = String(date.getMonth() + 1).padStart(2, '0');
  var day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

function formatFrenchDate(value) {
  var date = new Date(value + 'T12:00:00');
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

function showBookingForm() {
  bookingForm.hidden = false;
  bookingSummary.hidden = true;
}

function keepEndDateAfterStart(startInput, endInput, fallbackMin) {
  endInput.min = startInput.value || fallbackMin;
  if (endInput.value && endInput.value < endInput.min) {
    endInput.value = '';
  }
}

if (bookingDialog && bookingForm) {
  var today = localDateString(new Date());
  bookingStart.min = today;
  bookingEnd.min = today;

  var vehicleGrid = document.querySelector('#vehicle-grid');
  if (vehicleGrid) {
    vehicleGrid.addEventListener('click', function (event) {
      var button = event.target.closest('[data-vehicle]');
      if (!button) {
        return;
      }
      bookingVehicle.value = button.dataset.vehicle;
      showBookingForm();
      bookingDialog.showModal();
    });
  }

  bookingStart.addEventListener('change', function () {
    keepEndDateAfterStart(bookingStart, bookingEnd, bookingStart.min);
  });

  bookingForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var startLabel = formatFrenchDate(bookingStart.value);
    var endLabel = formatFrenchDate(bookingEnd.value);
    var car = RihlaStore.findCarByLabel(bookingVehicle.value);
    var days = RihlaStore.daysBetween(bookingStart.value, bookingEnd.value);
    var amount = car ? Number(car.price) * days : 0;
    summaryText.textContent = bookingVehicle.value + ' · Du ' + startLabel + ' au ' + endLabel + ' · ' + amount + ' DH.';
    bookingForm.hidden = true;
    bookingSummary.hidden = false;
  });

  document.querySelector('.close-dialog').addEventListener('click', function () {
    bookingDialog.close();
  });

  document.querySelector('#edit-booking').addEventListener('click', showBookingForm);

  var confirmButton = document.querySelector('#confirm-booking');
  if (confirmButton) {
    confirmButton.addEventListener('click', function () {
      var car = RihlaStore.findCarByLabel(bookingVehicle.value);
      if (!car) {
        return;
      }
      var draft = {
        carId: car.id,
        carLabel: RihlaStore.carLabel(car),
        start: bookingStart.value,
        end: bookingEnd.value
      };
      var user = RihlaAuth.session();
      if (!user) {
        RihlaStore.saveDraft(draft);
        location.href = 'login.html?next=' + encodeURIComponent('pages/account.html');
        return;
      }
      if (user.role !== RihlaConfig.roles.customer) {
        location.href = 'pages/bookings/add.html';
        return;
      }
      RihlaStore.addBooking({
        customerId: user.id,
        customerName: user.name,
        carId: draft.carId,
        carLabel: draft.carLabel,
        start: draft.start,
        end: draft.end,
        status: 'pending'
      });
      RihlaAuth.setFlash('Votre réservation a été enregistrée.');
      location.href = 'pages/account.html';
    });
  }

  var plannerForm = document.querySelector('#planner-form');
  var plannerVehicle = document.querySelector('#planner-vehicle');
  var plannerStart = document.querySelector('#planner-start');
  var plannerEnd = document.querySelector('#planner-end');

  if (plannerForm) {
    plannerStart.min = today;
    plannerEnd.min = today;

    plannerStart.addEventListener('change', function () {
      keepEndDateAfterStart(plannerStart, plannerEnd, today);
    });

    plannerForm.addEventListener('submit', function (event) {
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
