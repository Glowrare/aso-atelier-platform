// export const passwordSecurityCheck = (password) => {
//   const minLength = 8;
//   const hasUpperCase = /[A-Z]/.test(password);
//   const hasLowerCase = /[a-z]/.test(password);
//   const hasNumber = /\d/.test(password);
//   return (
//     password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber
//   );
// };

export const passwordSecurityCheck = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const errors = [];

  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters.`);
  }
  if (!hasUpperCase) {
    errors.push('Password must include at least one uppercase letter.');
  }
  if (!hasLowerCase) {
    errors.push('Password must include at least one lowercase letter.');
  }
  if (!hasNumber) {
    errors.push('Password must include at least one number.');
  }
  if (!hasSpecialChar) {
    errors.push('Password must include at least one special character.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const PASSWORD_SECURITY_CHECK_MESSAGE =
  'Password must be at least 8 characters, include an uppercase letter, a lowercase letter, a number, and a special character (!@#$%^&*).';
