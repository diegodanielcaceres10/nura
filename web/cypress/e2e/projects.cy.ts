import { byCy } from '../support/helpers';

const filterChip = (label: string): Cypress.Chainable<JQuery<HTMLElement>> => cy.contains('[data-cy="project-filter"]', label);
const CENTERED = { scrollBehavior: 'center' } as const;

describe('Projects section', () => {
  beforeEach(() => {
    cy.visit('/en');
    byCy('ai-section').scrollIntoView();
  });

  describe('AI-assisted development (section A)', () => {
    it('lists the AI-assisted project before the repositories', () => {
      byCy('ai-section').find('[data-cy="ai-project-card"]').should('have.length.at.least', 1);
      byCy('ai-section').find('[data-project-id="luma"]').should('exist');

      byCy('ai-section').then(($ai) => {
        byCy('repos-section').then(($repos) => {
          expect($ai[0]?.compareDocumentPosition($repos[0] as Node)).to.satisfy((position: number) => (position & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
        });
      });
    });

    it('opens the project page from the card', () => {
      byCy('ai-card-more').first().click(CENTERED);

      cy.location('pathname').should('eq', '/en/work/luma');
      byCy('work-ai-badge').should('be.visible');
    });
  });

  describe('projects and repositories (section B)', () => {
    it('keeps AI-assisted projects out of the grid', () => {
      byCy('repos-section').find('[data-cy="project-card"]').should('have.length.at.least', 1);
      byCy('repos-section').find('[data-project-id="luma"]').should('not.exist');
      byCy('repos-section').find('[data-cy="ai-project-card"]').should('not.exist');
    });

    it('offers no filter for a technology only used by AI-assisted projects', () => {
      byCy('repos-section').scrollIntoView();

      filterChip('Flutter').should('not.exist');
    });

    it('filters by technology and shows every project again when cleared', () => {
      byCy('repos-section').scrollIntoView();

      filterChip('Capacitor').click(CENTERED);

      filterChip('Capacitor').should('have.attr', 'aria-pressed', 'true');
      byCy('project-card').should('have.length', 1).and('have.attr', 'data-project-id', 'ionic-plugin-lab');

      filterChip('Todos').click(CENTERED);

      filterChip('Todos').should('have.attr', 'aria-pressed', 'true');
      byCy('project-card').should('have.length.greaterThan', 1);
    });

    it('opens a project page and comes back to the projects section', () => {
      cy.get('[data-cy="project-card"][data-project-id="nura"]').find('[data-cy="project-more"]').click(CENTERED);

      cy.location('pathname').should('eq', '/en/work/nura');

      byCy('work-back').click();

      cy.location('pathname').should('match', /^\/en\/?$/);
      cy.location('hash').should('eq', '#projects');
      byCy('ai-section').should('exist');
    });
  });
});
