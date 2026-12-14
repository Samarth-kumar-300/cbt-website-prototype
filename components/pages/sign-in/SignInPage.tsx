import Image from 'next/image';
import { TextReveal } from '@/components/shared/TextReveal';
import { THERAPIST_SIGN_IN } from '@/components/shared/sign-in-links';
import { APP_LINKS } from '@/lib/app-links';
import { StoreBadge } from '@/components/pages/pricing/sections/StoreBadge';
import { signInContent as c } from './content';
import { SignInForm } from './SignInForm';

export function SignInPage() {
  return (
    <section
      className="px-5 pb-12 pt-[96px] sm:pt-[116px] lg:px-[84px] lg:pb-[84px] lg:pt-[142px]"
      style={{ background: 'linear-gradient(100deg, #e7f1ef 0%, #f3eef5 45%, #fbece9 100%)' }}
    >
      <div className="mx-auto grid max-w-[1248px] grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col items-start gap-3 lg:col-span-6 lg:gap-4 lg:pt-10">
          <TextReveal as="h1" split="lines" trigger="load" className="font-heading text-[28px] font-semibold leading-[36px] text-brand-teal sm:text-[32px] sm:leading-[42px] lg:text-[40px] lg:leading-[56px]">
            {c.headingLead}
            <span className="text-content-brand-secondary">CognitiveBotics</span>
          </TextReveal>
          <p className="text-[15px] leading-[24px] text-text-default sm:text-[16px] sm:leading-[26px] lg:text-[20px] lg:leading-[29px]">{c.support}</p>
          <div className="relative mt-4 hidden aspect-[2280/1938] w-full max-w-[440px] lg:block">
            <Image
              src="/images/sign-in/login-illustration.webp"
              alt="A therapist, a parent, a child and the CognitiveBotics mascot gather around a tablet"
              fill
              sizes="440px"
              className="object-contain"
              priority
            />
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-5 lg:col-start-8">
          <SignInForm />
          <div className="flex flex-col items-start gap-4 lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[14px] leading-[20px] text-text-secondary">{c.app.label}</span>
              <StoreBadge store="apple" href={APP_LINKS.appStore} label="Download on the App Store" height={32} />
              <StoreBadge store="google" href={APP_LINKS.googlePlay} label="Get it on Google Play" height={32} />
            </div>
            <p className="text-[14px] leading-[20px] text-text-secondary">
              {c.therapist.lead}{' '}
              <a href={THERAPIST_SIGN_IN.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-content-brand underline-offset-4 hover:underline focus-visible:underline">
                {c.therapist.label}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
