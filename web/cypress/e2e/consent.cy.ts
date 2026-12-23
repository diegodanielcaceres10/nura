import { byCy, expectNoA11yViolations } from '../support/helpers';

const ANALYTICS_SCRIPT = 'script[src*="googletagmanager.com"]';

// An expired choice counts as no decision, and stops the shared setup from rejecting on the visitor's behalf.
const visitAsNewVisitor = (): void => {
  cy.visit('/en', { onBeforeLoad: (win) => win.localStorage.setItem('nura.analytics-consent', JSON.stringify({ choice: 'denied', decidedAt: 0 })) });
};

describe('Analytics consent', () => {
  beforeEach(visitAsNewVisitor);

  it('loads Analytics only after accepting, and remembers the choice', () => {
    byCy('consent-accept').should('be.visible');
    cy.get(ANALYTICS_SCRIPT).should('not.exist');

    byCy('consent-accept').click();

    cy.get(ANALYTICS_SCRIPT).should('exist');
    cy.reload();
    cy.get(ANALYTICS_SCRIPT).should('exist');
    byCy('consent-accept').should('not.exist');
  });

  it('loads nothing after rejecting, and lets the visitor change the choice', () => {
    byCy('consent-reject').click();
    cy.get(ANALYTICS_SCRIPT).should('not.exist');

    byCy('footer-consent-settings').click();
    byCy('consent-accept').click();

    cy.get(ANALYTICS_SCRIPT).should('exist');
  });

  it('opens the privacy notice from the banner', () => {
    byCy('consent-privacy').click();

    cy.location('pathname').should('eq', '/en/privacy');
    cy.contains('h1', 'Privacy notice').should('be.visible');
  });

  it('has no accessibility violations with the banner open', () => {
    byCy('consent-accept').should('be.visible');

    expectNoA11yViolations();
  });
});
