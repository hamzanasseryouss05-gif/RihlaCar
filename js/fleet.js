const RihlaFleet = (() => {
  const cars = [
    { make: 'BMW', model: 'X5', year: '2020', note: 'SUV spacieux pour voyager avec vos proches.' },
    { make: 'Audi', model: 'S7', year: '2023', note: 'Berline sportive pour les longs trajets.' },
    { make: 'Toyota', model: 'Camry', year: '2021', note: 'Berline confortable pour le quotidien.' },
    { make: 'Mercedes-Benz', model: 'C-Class', year: '2022', note: 'Berline premium pour partir sereinement.' }
  ];

  function label(car) {
    return `${car.make} ${car.model} (${car.year})`;
  }

  function fillSelect(select) {
    if (!select) return;
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choisir une voiture';
    select.appendChild(placeholder);
    cars.forEach((car) => {
      const option = document.createElement('option');
      option.value = label(car);
      option.textContent = `${car.make} ${car.model} · ${car.year}`;
      select.appendChild(option);
    });
  }

  function render() {
    const container = document.querySelector('#vehicle-grid');
    if (!container) return;
    container.replaceChildren();
    cars.forEach((car) => {
      const article = document.createElement('article');
      article.className = 'vehicle-card';
      const stage = document.createElement('div');
      stage.className = 'vehicle-stage';
      const viewer = document.createElement('model-viewer');
      viewer.setAttribute('data-ci-make', car.make);
      viewer.setAttribute('data-ci-model', car.model);
      viewer.setAttribute('data-ci-year', car.year);
      viewer.setAttribute('data-ci-backdrop', 'light');
      viewer.setAttribute('data-ci-speed', '20');
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('alt', `${car.make} ${car.model}`);
      stage.appendChild(viewer);

      const info = document.createElement('div');
      info.className = 'vehicle-info';
      const year = document.createElement('span');
      year.className = 'category-label';
      year.textContent = car.year;
      const title = document.createElement('h3');
      title.textContent = `${car.make} ${car.model}`;
      const note = document.createElement('p');
      note.textContent = car.note;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'reserve-button';
      button.dataset.vehicle = label(car);
      button.innerHTML = 'Réserver cette voiture <span aria-hidden="true">→</span>';
      info.append(year, title, note, button);
      article.append(stage, info);
      container.appendChild(article);
    });
    fillSelect(document.querySelector('#planner-vehicle'));
    fillSelect(document.querySelector('#booking-vehicle'));
  }

  render();
  return { cars, label };
})();
