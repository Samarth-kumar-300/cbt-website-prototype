/** Checks for the Parent sign in form. Client side only: the prototype has no authentication. */
export const MOBILE_LENGTH = 10;
export const OTP_LENGTH = 6;

const digits = (v: string) => v.replace(/\D/g, '');

/** The 10-digit mobile number inside what a parent typed. Drops spaces and dashes, a leading 91 (when 12 digits) and a leading 0 (when 11). */
export function normaliseMobile(value: string): string {
  const d = digits(value);
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
}

/** Empty string when the value is fine, otherwise the message to show. */
export function validateMobile(value: string): string {
  const d = normaliseMobile(value);
  if (!digits(value)) return 'Enter your 10-digit mobile number.';
  if (d.length !== MOBILE_LENGTH) return 'Your mobile number needs 10 digits. Check it and try again.';
  return '';
}

export function validatePassword(value: string): string {
  return value ? '' : 'Enter your password.';
}

export function validateOtp(value: string): string {
  const d = digits(value);
  if (!d) return 'Enter the 6-digit OTP.';
  if (d.length !== OTP_LENGTH) return 'Your OTP has 6 digits. Check it and try again.';
  return '';
}
