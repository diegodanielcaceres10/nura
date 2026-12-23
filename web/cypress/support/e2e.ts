import './diagnostics';

/**
 * The development server sends server-rendered pages, which look ready before Angular has attached
 * its event handlers. Angular marks every element it still has to hydrate with an `ngh` attribute and
 * removes them all once the app is interactive. A click made earlier is lost, so every visit waits for that.
 */
const HYDRATION_TIMEOUT_MS = 30_000;

Cypress.Commands.overwrite('visit', (originalVisit, ...args) => {
  originalVisit(...args);
  // CSS entrance and scroll-reveal animations can move a target between
  // Cypress calculating its click coordinates and dispatching the event.
  // They are presentation-only, so keep the test environment deterministic.
  cy.document({ log: false }).then((doc) => {
    const style = doc.createElement('style');
    style.textContent = `
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .reveal-init, .reveal-init.revealed { opacity: 1 !important; transform: none !important; }
    `;
    doc.head.appendChild(style);
  });
  // The SSR markup can briefly look hydrated before Angular has attached all
  // event handlers. Give the client bootstrap (and the 700ms header entrance
  // animation) time to settle before a spec can interact with the page.
  cy.wait(800, { log: false });
  cy.get('[ngh]', { log: false, timeout: HYDRATION_TIMEOUT_MS }).should('not.exist');
  return cy.window({ log: false });
});

/**
 * Google Analytics loads once a visitor accepts it. Blocking its hosts keeps test
 * traffic out of the real property and the third-party script out of the page under test.
 */
const ANALYTICS_HOSTNAME = /^(.+\.)?(googletagmanager\.com|google-analytics\.com|analytics\.google\.com)$/;

beforeEach(() => {
  cy.intercept({ hostname: ANALYTICS_HOSTNAME }, (request) => request.destroy());
});

// The consent banner covers the bottom of the page, so visits start as a visitor who already rejected.
Cypress.on('window:before:load', (win) => {
  if (!win.localStorage.getItem('nura.analytics-consent')) {
    win.localStorage.setItem('nura.analytics-consent', JSON.stringify({ choice: 'denied', decidedAt: Date.now() }));
  }
});
