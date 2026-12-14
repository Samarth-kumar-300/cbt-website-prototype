'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { normaliseMobile, OTP_LENGTH, validateMobile, validateOtp, validatePassword } from '@/lib/sign-in-form';
import { CONTROL, CONTROL_BASE, DEMO_CARD, LABEL } from '@/components/pages/try-demo/form-styles';
import { signInContent as c } from './content';

type Method = 'password' | 'otp';

const RESEND_SECONDS = 30;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const LINK = 'min-h-[44px] text-[14px] font-semibold text-content-brand underline-offset-4 hover:underline focus-visible:underline';
type Errors = Partial<Record<'mobile' | 'password' | 'otp', string>>;

const border = (error?: string) => (error ? 'border-error' : 'border-brand-teal-100');

function ErrorText({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={`${id}-error`} role="alert" className="mt-1 text-[14px] text-error">
      {message}
    </p>
  ) : null;
}

export function SignInForm() {
  // OTP first: a parent in a hurry types a number and taps once. Password is the quiet alternative.
  const [method, setMethod] = useState<Method>('otp');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState('');
  const mobileRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);

  const otpStep = method === 'otp' && otpSent;

  // Move focus to the OTP field once it appears.
  useEffect(() => {
    if (otpStep) otpRef.current?.focus();
  }, [otpStep]);

  // Resend countdown.
  useEffect(() => {
    if (!otpStep || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [otpStep, seconds]);

  const clear = (field: keyof Errors) => setErrors((e) => ({ ...e, [field]: undefined }));
  const shownMobile = `+91 ${normaliseMobile(mobile)}`;

  // The number stays filled in when the method changes.
  const switchMethod = (next: Method) => {
    setMethod(next);
    setOtpSent(false);
    setOtp('');
    setErrors({});
    setStatus('');
  };

  const editNumber = () => {
    setOtpSent(false);
    setOtp('');
    setErrors({});
    setStatus('');
    requestAnimationFrame(() => mobileRef.current?.focus());
  };

  const sendOtp = () => {
    const mobileError = validateMobile(mobile);
    if (mobileError) {
      setErrors({ mobile: mobileError });
      mobileRef.current?.focus();
      return;
    }
    setErrors({});
    setOtp('');
    setOtpSent(true);
    setSeconds(RESEND_SECONDS);
    setStatus(`${c.card.otpSentTo} ${shownMobile}`);
  };

  const submitOtp = (value: string) => {
    const otpError = validateOtp(value);
    if (otpError) {
      setErrors({ otp: otpError });
      otpRef.current?.focus();
      return;
    }
    setErrors({});
    setStatus(c.card.prototypeNote);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (method === 'otp') return otpSent ? submitOtp(otp) : sendOtp();
    const next: Errors = { mobile: validateMobile(mobile), password: validatePassword(password) };
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Errors;
    setErrors(clean);
    if (clean.mobile) return mobileRef.current?.focus();
    if (clean.password) return passwordRef.current?.focus();
    setStatus(c.card.prototypeNote);
  };

  const primary = method === 'otp' && !otpSent ? c.card.sendOtp : c.card.signIn;

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby="sign-in-title" className={`${DEMO_CARD} max-lg:gap-5`}>
      <h2 id="sign-in-title" className="font-heading text-[22px] font-semibold leading-[30px] text-brand-teal lg:text-[28px] lg:leading-[36px]">
        {c.card.title}
      </h2>

      {otpStep ? (
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-[14px] leading-[22px] text-text-secondary">
            {c.card.otpSentTo}
            <strong className="block text-[18px] font-semibold leading-[26px] text-text-default">{shownMobile}</strong>
          </p>
          <button type="button" onClick={editNumber} className={`${LINK} shrink-0`}>
            {c.card.editNumber}
          </button>
        </div>
      ) : (
        <div>
          <label htmlFor="sign-in-mobile" className={LABEL}>
            {c.card.mobileLabel}
          </label>
          <div className="flex gap-2">
            <span aria-hidden="true" className={`${CONTROL_BASE} flex shrink-0 items-center border-brand-teal-100`}>
              +91
            </span>
            <input
              ref={mobileRef}
              id="sign-in-mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                clear('mobile');
              }}
              aria-invalid={errors.mobile ? true : undefined}
              aria-describedby={errors.mobile ? 'sign-in-mobile-error' : undefined}
              className={`${CONTROL} ${border(errors.mobile)}`}
            />
          </div>
          <ErrorText id="sign-in-mobile" message={errors.mobile} />
        </div>
      )}

      {method === 'password' ? (
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="sign-in-password" className={LABEL}>
              {c.card.passwordLabel}
            </label>
            <Link href="/coming-soon" className="text-[14px] font-semibold text-content-brand underline-offset-4 hover:underline focus-visible:underline">
              {c.card.forgot}
            </Link>
          </div>
          <div className="relative">
            <input
              ref={passwordRef}
              id="sign-in-password"
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clear('password');
              }}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'sign-in-password-error' : undefined}
              className={`${CONTROL} pr-12 ${border(errors.password)}`}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? c.card.hidePassword : c.card.showPassword}
              aria-pressed={show}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-text-secondary hover:text-brand-teal focus-visible:text-brand-teal"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
                {show ? null : <path d="m3 3 18 18" />}
              </svg>
            </button>
          </div>
          <ErrorText id="sign-in-password" message={errors.password} />
        </div>
      ) : null}

      {otpStep ? (
        <div>
          <label htmlFor="sign-in-otp" className={LABEL}>
            {c.card.otpLabel}
          </label>
          <input
            ref={otpRef}
            id="sign-in-otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            value={otp}
            onChange={(e) => {
              const value = e.target.value;
              setOtp(value);
              clear('otp');
              // The 6th digit signs the parent in, so there is nothing else to tap.
              if (value.replace(/\D/g, '').length === OTP_LENGTH) submitOtp(value);
            }}
            aria-invalid={errors.otp ? true : undefined}
            aria-describedby={errors.otp ? 'sign-in-otp-error' : undefined}
            className={`${CONTROL} text-[20px] font-semibold tracking-[0.2em] ${border(errors.otp)}`}
          />
          <ErrorText id="sign-in-otp" message={errors.otp} />
          {seconds > 0 ? (
            <p className="mt-2 text-[14px] leading-[22px] text-text-secondary">
              {c.card.resendIn} {clock(seconds)}
            </p>
          ) : (
            <button type="button" onClick={sendOtp} className={`${LINK} -mt-1`}>
              {c.card.resendOtp}
            </button>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center justify-center gap-[10px] rounded-full bg-brand-teal py-4 text-[18px] font-semibold text-content-knockout transition-colors hover:bg-[#0f4548]"
        >
          {primary}
        </button>
        <button type="button" onClick={() => switchMethod(method === 'otp' ? 'password' : 'otp')} className={`${LINK} self-center`}>
          {method === 'otp' ? c.card.usePassword : c.card.useOtp}
        </button>
      </div>

      {/* "OTP sent to" is already on screen above the field, so it is announced to screen readers only. */}
      <p role="status" aria-live="polite" className={status.startsWith(c.card.otpSentTo) ? 'sr-only' : 'min-h-0 text-[14px] leading-[22px] text-text-secondary empty:hidden'}>
        {status}
      </p>

      <p className="border-t border-brand-teal-100 pt-4 text-[14px] leading-[22px] text-text-secondary">
        {c.help.invite}
        <br />
        <Link href={c.help.contact.href} className="font-semibold text-content-brand underline-offset-4 hover:underline focus-visible:underline">
          {c.help.contact.label}
        </Link>
      </p>
    </form>
  );
}
