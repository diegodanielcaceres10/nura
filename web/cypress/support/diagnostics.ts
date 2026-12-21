/**
 * Temporary instrumentation for clicks that do nothing in CI. Every entry appears as a "diag" line in the
 * Cypress command log and in failure screenshots. Remove this file and its import once the cause is fixed.
 */
const STACK_FRAMES = 4;

const log = (message: string): void => {
  Cypress.log({ name: 'diag', message });
};

const callers = (): string =>
  (new Error().stack ?? '')
    .split('\n')
    .slice(3, 3 + STACK_FRAMES)
    .map((frame) => frame.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/(.*?)(:\d+){2}\)?$/, '$1'))
    .join(' < ');

const traceHistory = (win: Cypress.AUTWindow, method: 'pushState' | 'replaceState'): void => {
  const original = win.history[method].bind(win.history);
  win.history[method] = (state: unknown, unused: string, url?: string | URL | null): void => {
    log(`${method} ${String(url ?? '')} <- ${callers()}`);
    original(state, unused, url);
  };
};

const traceClicks = (win: Cypress.AUTWindow): void => {
  win.addEventListener(
    'click',
    (event) => {
      const target = event.target instanceof win.Element ? (event.target.getAttribute('data-cy') ?? event.target.tagName) : 'unknown';
      log(`click reached ${target}`);
    },
    true
  );
};

const traceToggles = (win: Cypress.AUTWindow): void => {
  const observer = new win.MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      const name = mutation.attributeName ?? '';
      if (mutation.target instanceof win.Element) {
        log(`${name} of ${mutation.target.getAttribute('data-cy') ?? mutation.target.tagName} is now ${mutation.target.getAttribute(name)}`);
      }
    });
  });
  observer.observe(win.document, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-expanded'] });
};

Cypress.on('window:before:load', (win) => {
  log('AUT loading');
  traceHistory(win, 'pushState');
  traceHistory(win, 'replaceState');
  traceClicks(win);
  traceToggles(win);
});

Cypress.on('window:before:unload', () => log('AUT unloading'));
