import { useEffect, type RefObject } from 'react';

/**
 * While a story's dialog is open, makes the rest of the page inert, so focus cannot reach another card and
 * only one dialog can ever be open. When it closes, the page comes back and focus returns to `returnTo`.
 * The dialog itself is a portal on <body>, found by its role.
 */
export function useModalPage(open: boolean, returnTo: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const target = returnTo.current;
    const dialog = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].pop();
    const root = dialog?.closest('body > *');
    const others = [...document.body.children].filter((el) => el !== root && !(el as HTMLElement).inert) as HTMLElement[];
    others.forEach((el) => {
      el.inert = true;
    });
    return () => {
      others.forEach((el) => {
        el.inert = false;
      });
      target?.focus();
    };
  }, [open, returnTo]);
}
