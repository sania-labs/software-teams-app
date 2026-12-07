export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const MIN_PASSWORD_LENGTH = 6; // Firebase Auth minimum
