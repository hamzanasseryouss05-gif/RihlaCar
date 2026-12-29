// حفظ البيانات في المتصفح وقراءتها

var RihlaStorage = {
  get: function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw == null) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  },

  set: function (key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove: function (key) {
    localStorage.removeItem(key);
  }
};
