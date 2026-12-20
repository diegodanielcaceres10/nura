import { byCy } from '../support/helpers';

const EXTERNAL_ACTIONS = ['repo', 'demo', 'landing', 'android'];

describe('Work page', () => {
  describe('AI-assisted project with two galleries', () => {
    beforeEach(() => {
      cy.visit('/en/work/luma');
    });

    it('flags the project as AI-assisted', () => {
      byCy('work-ai-badge').should('be.visible');
    });

    it('opens every external resource safely in a new tab', () => {
      EXTERNAL_ACTIONS.forEach((action) => {
        byCy(`work-action-${action}`)
          .should('be.visible')
          .and('have.attr', 'target', '_blank')
          .and('have.attr', 'rel')
          .and('match', /noopener/);
        byCy(`work-action-${action}`).should('have.attr', 'href').and('match', /^https:\/\//);
      });

      byCy('work-action-android').should('have.attr', 'href').and('match', /\.apk$/);
      byCy('work-action-npm').should('not.exist');
    });

    it('shows one gallery at a time and switches with the tabs', () => {
      byCy('work-tab-portrait').should('have.attr', 'aria-selected', 'true');
      byCy('work-gallery-portrait').should('exist');
      byCy('work-gallery-landscape').should('not.exist');

      byCy('work-tab-landscape').click();

      byCy('work-tab-landscape').should('have.attr', 'aria-selected', 'true');
      byCy('work-gallery-landscape').should('exist');
      byCy('work-gallery-portrait').should('not.exist');
    });

    it('moves between the tabs with the arrow keys, keeping only the selected tab in the tab order', () => {
      byCy('work-tab-portrait').should('have.attr', 'tabindex', '0');
      byCy('work-tab-landscape').should('have.attr', 'tabindex', '-1');

      byCy('work-tab-portrait').focus().type('{rightarrow}');

      byCy('work-tab-landscape').should('have.attr', 'aria-selected', 'true').and('have.focus');

      byCy('work-tab-landscape').type('{leftarrow}');

      byCy('work-tab-portrait').should('have.attr', 'aria-selected', 'true').and('have.focus');
    });
  });

  describe('project without AI assistance or galleries', () => {
    beforeEach(() => {
      cy.visit('/en/work/nura');
    });

    it('shows only what the project has', () => {
      byCy('work-action-repo').should('be.visible');
      byCy('work-action-android').should('not.exist');
      byCy('work-ai-badge').should('not.exist');
      byCy('work-tab-portrait').should('not.exist');
      byCy('work-gallery-portrait').should('not.exist');
    });
  });

  describe('project with a single gallery', () => {
    it('shows the gallery without tabs', () => {
      cy.visit('/en/work/ionic-plugin-lab');

      byCy('work-gallery-portrait').should('exist');
      byCy('work-tab-portrait').should('not.exist');
      byCy('work-tab-landscape').should('not.exist');
    });
  });

  describe('unknown project', () => {
    it('explains that the project does not exist and lets the visitor go back', () => {
      cy.visit('/en/work/does-not-exist');

      byCy('work-not-found').should('be.visible');

      byCy('work-back').click();

      cy.location('pathname').should('match', /^\/en\/?$/);
      cy.location('hash').should('eq', '#projects');
    });
  });

  it('returns to the projects section of the same language', () => {
    cy.visit('/pt/work/luma');

    cy.get('html').should('have.attr', 'lang', 'pt');

    byCy('work-back').click();

    cy.location('pathname').should('match', /^\/pt\/?$/);
    cy.location('hash').should('eq', '#projects');
  });
});
