// بيانات الموقع: سيارات، حجوزات، دفع، وكالات، فئات

var RihlaStore = (function () {
  var keys = RihlaConfig.storage;

  function newId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }

  function daysBetween(start, end) {
    var a = new Date(start + 'T12:00:00');
    var b = new Date(end + 'T12:00:00');
    var days = Math.round((b - a) / (24 * 60 * 60 * 1000));
    if (days < 1) {
      return 1;
    }
    return days;
  }

  function carLabel(car) {
    if (!car) {
      return '';
    }
    return car.make + ' ' + car.model + ' (' + car.year + ')';
  }

  function collection(key, seed) {
    function all() {
      var list = RihlaStorage.get(key, null);
      if (list == null) {
        var copy = seed.slice();
        RihlaStorage.set(key, copy);
        return copy;
      }
      return list;
    }

    function save(list) {
      RihlaStorage.set(key, list);
    }

    function byId(id) {
      var list = all();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          return list[i];
        }
      }
      return null;
    }

    function add(item) {
      var list = all();
      list.push(item);
      save(list);
      return item;
    }

    function update(id, fields) {
      var list = all();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          for (var name in fields) {
            if (Object.prototype.hasOwnProperty.call(fields, name)) {
              list[i][name] = fields[name];
            }
          }
          save(list);
          return list[i];
        }
      }
      return null;
    }

    function remove(id) {
      var list = all();
      var next = [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id !== id) {
          next.push(list[i]);
        }
      }
      save(next);
    }

    return {
      all: all,
      byId: byId,
      add: add,
      update: update,
      remove: remove
    };
  }

  var categories = collection(keys.categories, [
    { id: 'cat-suv', name: 'SUV', description: 'Véhicules spacieux pour la famille.' },
    { id: 'cat-berline', name: 'Berline', description: 'Berlines confortables pour la ville et la route.' }
  ]);

  var agencies = collection(keys.agencies, [
    { id: 'ag-casa', name: 'RihlaCar Casablanca', city: 'Casablanca', phone: '0522000000' },
    { id: 'ag-rabat', name: 'RihlaCar Rabat', city: 'Rabat', phone: '0537000000' }
  ]);

  var cars = collection(keys.cars, [
    {
      id: 'car-x5',
      make: 'BMW',
      model: 'X5',
      year: '2020',
      note: 'SUV spacieux pour voyager avec vos proches.',
      categoryId: 'cat-suv',
      agencyId: 'ag-casa',
      price: 900,
      available: true
    },
    {
      id: 'car-s7',
      make: 'Audi',
      model: 'S7',
      year: '2023',
      note: 'Berline sportive pour les longs trajets.',
      categoryId: 'cat-berline',
      agencyId: 'ag-casa',
      price: 1100,
      available: true
    },
    {
      id: 'car-camry',
      make: 'Toyota',
      model: 'Camry',
      year: '2021',
      note: 'Berline confortable pour le quotidien.',
      categoryId: 'cat-berline',
      agencyId: 'ag-rabat',
      price: 450,
      available: true
    },
    {
      id: 'car-cclass',
      make: 'Mercedes-Benz',
      model: 'C-Class',
      year: '2022',
      note: 'Berline premium pour partir sereinement.',
      categoryId: 'cat-berline',
      agencyId: 'ag-rabat',
      price: 800,
      available: true
    }
  ]);

  var bookings = collection(keys.bookings, [
    {
      id: 'bk-demo',
      customerId: 'usr-client',
      customerName: 'Client Démo',
      carId: 'car-camry',
      carLabel: 'Toyota Camry (2021)',
      start: '2026-12-20',
      end: '2026-12-23',
      status: 'confirmed',
      amount: 1350,
      createdAt: '2026-12-15T10:00:00.000Z'
    }
  ]);

  var payments = collection(keys.payments, [
    {
      id: 'pay-demo',
      bookingId: 'bk-demo',
      amount: 1350,
      method: 'Carte',
      status: 'paid',
      date: '2026-12-15'
    }
  ]);

  function publicCars() {
    var list = cars.all();
    var visible = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].available !== false) {
        visible.push(list[i]);
      }
    }
    return visible;
  }

  function findCarByLabel(label) {
    var list = cars.all();
    for (var i = 0; i < list.length; i++) {
      if (carLabel(list[i]) === label) {
        return list[i];
      }
    }
    return null;
  }

  function bookingsForCustomer(customerId) {
    var list = bookings.all();
    var mine = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].customerId === customerId) {
        mine.push(list[i]);
      }
    }
    return mine;
  }

  function addBooking(data) {
    var car = cars.byId(data.carId);
    var days = daysBetween(data.start, data.end);
    var amount = car ? Number(car.price) * days : 0;
    var booking = {
      id: newId('bk'),
      customerId: data.customerId,
      customerName: data.customerName,
      carId: data.carId,
      carLabel: data.carLabel || carLabel(car),
      start: data.start,
      end: data.end,
      status: data.status || 'pending',
      amount: amount,
      createdAt: new Date().toISOString()
    };
    bookings.add(booking);
    payments.add({
      id: newId('pay'),
      bookingId: booking.id,
      amount: amount,
      method: data.method || 'Carte',
      status: data.status === 'confirmed' ? 'paid' : 'pending',
      date: data.start
    });
    return booking;
  }

  function saveDraft(draft) {
    sessionStorage.setItem(keys.draft, JSON.stringify(draft));
  }

  function takeDraft() {
    var raw = sessionStorage.getItem(keys.draft);
    sessionStorage.removeItem(keys.draft);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  return {
    newId: newId,
    daysBetween: daysBetween,
    carLabel: carLabel,
    categories: categories,
    agencies: agencies,
    cars: cars,
    bookings: bookings,
    payments: payments,
    publicCars: publicCars,
    findCarByLabel: findCarByLabel,
    bookingsForCustomer: bookingsForCustomer,
    addBooking: addBooking,
    saveDraft: saveDraft,
    takeDraft: takeDraft
  };
})();
