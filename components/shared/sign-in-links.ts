/** The two Sign in destinations. Parent sign in is a page on this site; Therapist sign in is the existing external login. */
export const PARENT_SIGN_IN = { label: 'Parent sign in', href: '/sign-in' } as const;
export const THERAPIST_SIGN_IN = { label: 'Therapist sign in', href: 'https://atcapp.cognitivebotics.com/login' } as const;
export const SIGN_IN_MENU = [PARENT_SIGN_IN, THERAPIST_SIGN_IN] as const;
