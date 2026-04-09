export const validatePhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateName = (name) => {
  return name && name.length >= 2 && name.length <= 100;
};

export const validateToken = (token) => {
  const tokenRegex = /^(GEN|CAR|ORT)-\d{3}$/;
  return tokenRegex.test(token);
};
