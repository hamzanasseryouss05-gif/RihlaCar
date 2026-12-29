// فحوصات بسيطة للنماذج

var RihlaValidation = {
  email: function (value) {
    if (typeof value !== 'string') {
      return false;
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  },

  password: function (value) {
    if (typeof value !== 'string') {
      return false;
    }
    if (value.length < 8) {
      return false;
    }
    if (!/[A-Za-z]/.test(value)) {
      return false;
    }
    return /\d/.test(value);
  },

  name: function (value) {
    if (typeof value !== 'string') {
      return false;
    }
    var name = value.trim();
    return name.length >= 2 && name.length <= 60;
  },

  phone: function (value) {
    if (typeof value !== 'string') {
      return false;
    }
    if (!value.trim()) {
      return true;
    }
    return /^[0-9+\s()-]{8,20}$/.test(value.trim());
  }
};
