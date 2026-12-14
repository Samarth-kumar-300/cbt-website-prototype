import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SignInForm } from '@/components/pages/sign-in/SignInForm';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const mobile = () => screen.getByLabelText('Mobile number');

async function sendOtp() {
  await userEvent.type(mobile(), '9876543210');
  await userEvent.click(screen.getByRole('button', { name: 'Send OTP' }));
}

describe('SignInForm (OTP first)', () => {
  it('opens on OTP with one primary button and a quiet password link', () => {
    render(<SignInForm />);
    expect(screen.getByRole('button', { name: 'Send OTP' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Use password instead' })).toBeInTheDocument();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByLabelText('Password', { selector: 'input' })).toBeNull();
  });

  it('asks for the number first, with a specific error and focus', async () => {
    render(<SignInForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Send OTP' }));
    expect(screen.getByText('Enter your 10-digit mobile number.')).toBeInTheDocument();
    expect(mobile()).toHaveFocus();
  });

  it('shows where the OTP went, focuses the field and starts the resend countdown', async () => {
    render(<SignInForm />);
    await sendOtp();
    expect(screen.getByText('+91 9876543210')).toBeInTheDocument();
    expect(screen.getByLabelText('6-digit OTP')).toHaveFocus();
    expect(screen.getByLabelText('6-digit OTP')).toHaveAttribute('autocomplete', 'one-time-code');
    expect(screen.getByText('Resend OTP in 0:30')).toBeInTheDocument();
    expect(screen.queryByLabelText('Mobile number')).toBeNull();
  });

  it('signs in by itself on the 6th digit', async () => {
    render(<SignInForm />);
    await sendOtp();
    await userEvent.type(screen.getByLabelText('6-digit OTP'), '12345');
    expect(screen.getByRole('status')).not.toHaveTextContent('not connected');
    await userEvent.type(screen.getByLabelText('6-digit OTP'), '6');
    expect(screen.getByRole('status')).toHaveTextContent('Sign in is not connected in this prototype.');
  });

  it('flags a short OTP when the parent taps Sign in', async () => {
    render(<SignInForm />);
    await sendOtp();
    await userEvent.type(screen.getByLabelText('6-digit OTP'), '12');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Your OTP has 6 digits. Check it and try again.')).toBeInTheDocument();
  });

  it('turns the countdown into a Resend OTP button after 30 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<SignInForm />);
    await sendOtp();
    expect(screen.queryByRole('button', { name: 'Resend OTP' })).toBeNull();
    for (let i = 0; i < 30; i++) await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(screen.getByRole('button', { name: 'Resend OTP' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Resend OTP' }));
    expect(screen.getByText('Resend OTP in 0:30')).toBeInTheDocument();
  });

  it('lets a parent fix a wrong number with Edit number', async () => {
    render(<SignInForm />);
    await sendOtp();
    await userEvent.click(screen.getByRole('button', { name: 'Edit number' }));
    expect(mobile()).toHaveValue('9876543210');
    expect(screen.getByRole('button', { name: 'Send OTP' })).toBeInTheDocument();
  });
});

describe('SignInForm (password)', () => {
  it('keeps the number when switching and signs in with a password', async () => {
    render(<SignInForm />);
    await userEvent.type(mobile(), '9876543210');
    await userEvent.click(screen.getByRole('button', { name: 'Use password instead' }));
    expect(mobile()).toHaveValue('9876543210');
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Password', { selector: 'input' }), 'secret');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('status')).toHaveTextContent('Sign in is not connected in this prototype.');
  });

  it('goes back to OTP with Use OTP instead', async () => {
    render(<SignInForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Use password instead' }));
    await userEvent.click(screen.getByRole('button', { name: 'Use OTP instead' }));
    expect(screen.getByRole('button', { name: 'Send OTP' })).toBeInTheDocument();
  });

  it('toggles password visibility with a named button', async () => {
    render(<SignInForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Use password instead' }));
    const input = screen.getByLabelText('Password', { selector: 'input' });
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument();
  });
});

describe('SignInForm (OTP sent line)', () => {
  it('shows the number once on screen and keeps the announcement for screen readers', async () => {
    render(<SignInForm />);
    await sendOtp();
    expect(screen.getByRole('status')).toHaveClass('sr-only');
    expect(screen.getByRole('status')).toHaveTextContent('OTP sent to +91 9876543210');
  });
});
