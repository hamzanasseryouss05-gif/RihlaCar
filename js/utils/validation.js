const RihlaValidation = {
  email(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  },
  password(value) {
    return typeof value === 'string' && value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
  },
  name(value) {
    const name = typeof value === 'string' ? value.trim() : '';
    return name.length >= 2 && name.length <= 60;
  },
  phone(value) {
    if (typeof value !== 'string' || !value.trim()) return true;
    return /^[0-9+\s()-]{8,20}$/.test(value.trim());
  }
};
