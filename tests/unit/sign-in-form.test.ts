import { describe, expect, it } from 'vitest';
import { normaliseMobile, validateMobile, validateOtp, validatePassword } from '@/lib/sign-in-form';

describe('normaliseMobile', () => {
  it('keeps a plain 10-digit number', () => expect(normaliseMobile('9876543210')).toBe('9876543210'));
  it('drops spaces, dashes and a +91 prefix', () => {
    expect(normaliseMobile('+91 98765-43210')).toBe('9876543210');
    expect(normaliseMobile('09876543210')).toBe('9876543210');
  });
});

describe('validateMobile', () => {
  it('asks for a number when empty', () => expect(validateMobile('  ')).toBe('Enter your 10-digit mobile number.'));
  it('says what is wrong when the length is off', () => expect(validateMobile('98765')).toBe('Your mobile number needs 10 digits. Check it and try again.'));
  it('accepts 10 digits and a +91 form', () => {
    expect(validateMobile('9876543210')).toBe('');
    expect(validateMobile('+91 9876543210')).toBe('');
  });
});

describe('validatePassword and validateOtp', () => {
  it('asks for a password', () => {
    expect(validatePassword('')).toBe('Enter your password.');
    expect(validatePassword('x')).toBe('');
  });
  it('asks for a 6-digit OTP', () => {
    expect(validateOtp('')).toBe('Enter the 6-digit OTP.');
    expect(validateOtp('123')).toBe('Your OTP has 6 digits. Check it and try again.');
    expect(validateOtp('123456')).toBe('');
  });
});
