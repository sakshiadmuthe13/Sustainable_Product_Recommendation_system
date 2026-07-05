import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Validation helpers
export const isValidEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const isValidPhone = (phone: string) => {
  if (!phone) return false;
  // extract digits only
  const digits = phone.replace(/[^0-9]/g, '');
  // require exactly 10 digits
  return digits.length === 10;
};

export const isStrongPassword = (pwd: string) => {
  if (!pwd) return false;
  // at least 8 chars, one uppercase, one lowercase, one number, one special char
  const minLen = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[!@#\$%\^&\*()_+\-=[\]{};':"\\|,.<>\/?`~]/.test(pwd);
  return minLen && hasUpper && hasLower && hasNumber && hasSpecial;
};
