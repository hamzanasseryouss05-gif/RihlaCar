// إعدادات الحسابات والصلاحيات. لا تغيّر الأسماء لأن الصفحات تعتمد عليها.

var RihlaConfig = {
  storage: {
    users: 'rihlacar.users',
    session: 'rihlacar.session',
    flash: 'rihlacar.flash',
    draft: 'rihlacar.draft',
    cars: 'rihlacar.cars',
    categories: 'rihlacar.categories',
    agencies: 'rihlacar.agencies',
    bookings: 'rihlacar.bookings',
    payments: 'rihlacar.payments'
  },
  seedVersion: 1,
  roles: {
    admin: 'admin',
    customer: 'customer'
  },
  permissions: {
    admin: [
      'site.view',
      'account.view',
      'admin.access',
      'cars.manage',
      'customers.manage',
      'bookings.manage',
      'payments.manage',
      'agencies.manage',
      'categories.manage'
    ],
    customer: [
      'site.view',
      'account.view',
      'bookings.own'
    ]
  },
  sections: {
    dashboard: 'admin.access',
    cars: 'cars.manage',
    customers: 'customers.manage',
    bookings: 'bookings.manage',
    payments: 'payments.manage',
    agencies: 'agencies.manage',
    categories: 'categories.manage',
    account: 'account.view'
  },
  permissionLabels: {
    'site.view': 'Consulter le site public',
    'account.view': 'Gérer son propre compte',
    'bookings.own': 'Préparer ses propres réservations',
    'admin.access': 'Accéder au tableau de bord',
    'cars.manage': 'Gérer les véhicules',
    'customers.manage': 'Gérer les clients',
    'bookings.manage': 'Gérer toutes les réservations',
    'payments.manage': 'Gérer les paiements',
    'agencies.manage': 'Gérer les agences',
    'categories.manage': 'Gérer les catégories'
  },
  seedUsers: [
    {
      id: 'usr-admin',
      name: 'Admin Rihla',
      email: 'admin@rihlacar.com',
      phone: '',
      role: 'admin',
      passwordHash: 'f00ccde550924256797209bb0794da2331e7019684198df96dbe7f9e36257876'
    },
    {
      id: 'usr-client',
      name: 'Client Démo',
      email: 'client@rihlacar.com',
      phone: '0600000000',
      role: 'customer',
      passwordHash: '991655c177c90007122e1c3c50ace3c17c18f491cad71ef838cd68fff8e93483'
    }
  ]
};
