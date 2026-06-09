export const isEmail = (value) => /\S+@\S+\.\S+/.test(value);

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!isEmail(email)) errors.email = 'Use a valid email address';
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
  return errors;
};

export const validateRegister = ({ name, email, password, confirmPassword }) => {
  const errors = validateLogin({ email, password });
  if (!name || name.trim().length < 2) errors.name = 'Enter your full name';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords must match';
  return errors;
};
