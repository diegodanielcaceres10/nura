/**
 * The development server sends server-rendered pages, which look ready before Angular has attached
 * its event handlers. Angular marks every element it still has to hydrate with an `ngh` attribute and
 * removes them all once the app is interactive. A click made earlier is lost, so every visit waits for that.
 */
const HYDRATION_TIMEOUT_MS = 30_000;

Cypress.Commands.overwrite('visit', (originalVisit, ...args) => {
  originalVisit(...args);
  cy.get('[ngh]', { log: false, timeout: HYDRATION_TIMEOUT_MS }).should('not.exist');
  return cy.window({ log: false });
});

export {};
