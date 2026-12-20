import { byCy, expectNoHorizontalOverflow, VIEWPORTS } from '../support/helpers';

const MIN_TOUCH_TARGET_PX = 44;

describe('Home section', () => {
  VIEWPORTS.forEach((viewport) => {
    describe(`Viewport: ${viewport.name}`, () => {
      beforeEach(() => {
        cy.viewport(viewport.width, viewport.height);
        cy.visit('/en');
      });

      it('shows the name, both calls to action, the portrait and the four metric links', () => {
        byCy('home').should('be.visible');
        byCy('home-name').should('be.visible').and('contain.text', 'Diego Daniel').and('contain.text', 'Caceres');
        byCy('home-cta-primary').should('be.visible').and('have.attr', 'href');
        byCy('home-cta-secondary').should('be.visible').and('have.attr', 'href');
        byCy('home-portrait').should('be.visible');
        byCy('home-metric-link').should('have.length', 4);

        expectNoHorizontalOverflow();
      });

      it('offers two distinct calls to action that are easy to tap', () => {
        byCy('home-cta-primary').should('have.attr', 'href').and('match', /#case-study$/);
        byCy('home-cta-secondary').should('have.attr', 'href').and('match', /#contact$/);

        ['home-cta-primary', 'home-cta-secondary'].forEach((hook) => {
          byCy(hook).invoke('outerHeight').should('be.at.least', MIN_TOUCH_TARGET_PX);
        });
      });
    });
  });

  it('takes the visitor to the case studies from the primary call to action', () => {
    cy.visit('/en');

    byCy('home-cta-primary').click();

    cy.location('hash').should('eq', '#case-study');
  });
});
