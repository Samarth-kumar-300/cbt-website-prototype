# Parent sign in page and header split button

Date: 2026-12-10. Source: "Website content update, 4 dec" (upgrade the sign in page design) and the live parent login screenshot.

## Goal
A branded Parent sign in page at `/sign-in` that signs a parent in with the fewest steps, tells them where they are, and stays light.

## Header
- Sign in is a split button. The label opens `/sign-in` (Parent sign in). The chevron opens a menu: Parent sign in (`/sign-in`) and Therapist sign in (existing external login, unchanged).
- The mobile drawer has the same split row and the same two options.

## Page
- Desktop: left, heading "Welcome back to CognitiveBotics", one support line and one illustration. Right, the form card. Phone: form first, illustration hidden.
- Card: mobile number (+91), Password | OTP switch, one primary button, Forgot password?, help line, quiet app line, therapist link.
- Removed from the live screen: second full-width OTP button, QR code and app card, doodle wallpaper, second character, required asterisks, Remember me.

## Behaviour
- Client-side validation only (no auth in the prototype). A valid submit shows "Sign in is not connected in this prototype."
- OTP flow is front end only: Send OTP, then a 6-digit field.

## Copy
Sentence case, specific errors, OTP spelled out on first use. Full deck in `components/pages/sign-in/content.ts`.

## Out of scope
Therapist login page, real authentication, store URLs (badges go to Coming soon).
