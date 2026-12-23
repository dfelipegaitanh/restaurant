'use client';

import { useEffect } from 'react';

let initialized = false;

/**
 * Wires progressive-enhancement polyfills and ARIA sync for `popover="hint"`
 * + `interestfor` quick-recipe hovercards. Runs once per browser session.
 */
export function usePopoverEnhancements(): void {
  useEffect(() => {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;

    const handleToggle = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.id) return;
      if (target.getAttribute('popover') !== 'hint') return;

      const isOpen = target.matches(':popover-open');
      const escapedId = CSS.escape(target.id);
      const triggers = document.querySelectorAll<HTMLElement>(
        `[interestfor="${escapedId}"][popovertarget="${escapedId}"]`
      );
      for (const trigger of triggers) {
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
    };

    document.addEventListener('toggle', handleToggle, true);

    // Fallback for browsers with Popover support that lack `popover="hint"` (e.g. Safari)
    const probe = document.createElement('div');
    probe.setAttribute('popover', 'hint');
    if (typeof (probe as HTMLElement & { popover?: string }).popover === 'string') {
      const effectiveType = (probe as HTMLElement & { popover?: string }).popover;
      if (effectiveType !== 'hint') {
        const handleBeforeToggle = (event: Event) => {
          const toggleEvent = event as Event & { newState?: string };
          const target = event.target;
          if (!(target instanceof HTMLElement) || !target.id) return;
          if (toggleEvent.newState !== 'open') return;
          if (target.getAttribute('popover') !== 'hint') return;

          const escapedId = CSS.escape(target.id);
          const isToggletip = Boolean(
            document.querySelector(`[popovertarget="${escapedId}"]`)
          );
          if (isToggletip) {
            target.setAttribute('popover', 'auto');
          }
        };
        document.addEventListener('beforetoggle', handleBeforeToggle, true);
      }
    }

    // Conditionally load polyfills only when native APIs are absent
    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
      void import('@oddbird/popover-polyfill');
    }

    if (!('interestForElement' in HTMLButtonElement.prototype)) {
      void import('interestfor');
    }
  }, []);
}
