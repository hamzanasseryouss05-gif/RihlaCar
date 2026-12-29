// Affiche les voitures disponibles sur la page d'accueil.

var cars = RihlaStore.publicCars();

function createElement(tag, className, text) {
  var element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function carLabel(car) {
  return RihlaStore.carLabel(car);
}

function fillCarSelect(select) {
  if (!select) return;

  select.innerHTML = '<option value="">Choisir une voiture</option>';

  cars.forEach(function (car) {
    var option = createElement('option', '', car.make + ' ' + car.model + ' · ' + car.year);
    option.value = carLabel(car);
    select.appendChild(option);
  });
}

function createCarCard(car) {
  var card = createElement('article', 'vehicle-card');
  var stage = createElement('div', 'vehicle-stage');
  var viewer = document.createElement('model-viewer');

  viewer.setAttribute('data-ci-make', car.make);
  viewer.setAttribute('data-ci-model', car.model);
  viewer.setAttribute('data-ci-year', car.year);
  viewer.setAttribute('data-ci-backdrop', 'light');
  viewer.setAttribute('data-ci-speed', '20');
  viewer.setAttribute('camera-controls', '');
  viewer.setAttribute('alt', car.make + ' ' + car.model);
  stage.appendChild(viewer);

  var info = createElement('div', 'vehicle-info');
  info.appendChild(createElement('span', 'category-label', car.year));
  info.appendChild(createElement('h3', '', car.make + ' ' + car.model));
  info.appendChild(createElement('p', '', car.note));
  info.appendChild(createElement('p', 'vehicle-price', car.price + ' DH / jour'));

  var button = createElement('button', 'reserve-button', 'Réserver cette voiture →');
  button.type = 'button';
  button.dataset.vehicle = carLabel(car);
  info.appendChild(button);

  card.appendChild(stage);
  card.appendChild(info);
  return card;
}

var vehicleGrid = document.querySelector('#vehicle-grid');

if (vehicleGrid) {
  cars.forEach(function (car) {
    vehicleGrid.appendChild(createCarCard(car));
  });
}

fillCarSelect(document.querySelector('#planner-vehicle'));
fillCarSelect(document.querySelector('#booking-vehicle'));
