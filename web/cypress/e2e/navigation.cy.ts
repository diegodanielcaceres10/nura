import { byCy, expectInViewport } from '../support/helpers';

const SECTIONS = [
  { link: 'nav-home', id: 'home' },
  { link: 'nav-experiences', id: 'experiences' },
  { link: 'nav-projects', id: 'projects' },
  { link: 'nav-recommendations', id: 'recommendations' },
  { link: 'nav-about', id: 'about' },
  { link: 'nav-contact', id: 'contact' },
];

describe('Header navigation', () => {
  describe('on a wide screen', () => {
    beforeEach(() => {
      cy.viewport(1440, 900);
      cy.visit('/en');
    });

    it('shows every link and no menu button', () => {
      SECTIONS.forEach(({ link }) => byCy(link).should('be.visible'));
      byCy('nav-menu-toggle').should('not.be.visible');
    });

    SECTIONS.forEach(({ link, id }) => {
      it(`takes the visitor to the "${id}" section`, () => {
        cy.scrollTo('bottom');

        byCy(link).click();

        cy.location('hash').should('eq', `#${id}`);
        expectInViewport(`#${id}`);
      });
    });

    it('takes the visitor to the contact section from the call to action', () => {
      byCy('nav-cta').click();

      cy.location('hash').should('eq', '#contact');
      expectInViewport('#contact');
    });
  });

  describe('on a small screen', () => {
    beforeEach(() => {
      cy.viewport(375, 812);
      cy.visit('/en');
    });

    it('keeps the links in a menu that the button opens and closes', () => {
      byCy('nav-menu-toggle').should('be.visible').and('have.attr', 'aria-expanded', 'false');
      byCy('nav-projects').should('not.be.visible');

      byCy('nav-menu-toggle').click();

      byCy('nav-menu-toggle').should('have.attr', 'aria-expanded', 'true');
      byCy('nav-projects').should('be.visible');

      byCy('nav-menu-toggle').click();

      byCy('nav-menu-toggle').should('have.attr', 'aria-expanded', 'false');
      byCy('nav-projects').should('not.be.visible');
    });

    it('goes to the chosen section and closes the menu', () => {
      byCy('nav-menu-toggle').click();
      byCy('nav-about').click();

      cy.location('hash').should('eq', '#about');
      expectInViewport('#about');
      byCy('nav-menu-toggle').should('have.attr', 'aria-expanded', 'false');
    });
  });

  it('leads from a project page back to a section of the portfolio', () => {
    cy.viewport(1440, 900);
    cy.visit('/en/work/luma');

    byCy('nav-experiences').click();

    cy.location('pathname').should('match', /^\/en\/?$/);
    cy.location('hash').should('eq', '#experiences');
    expectInViewport('#experiences');
  });
});
