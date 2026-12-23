import { byCy, expectNoA11yViolations } from '../support/helpers';

// Each page is ready once its main landmark is on screen.
const PAGES = [
  { name: 'Home in English', url: '/en', ready: 'home' },
  { name: 'Home in German', url: '/de', ready: 'home' },
  { name: 'Project page of an AI-assisted project', url: '/en/work/luma', ready: 'work-back' },
  { name: 'Project page of a project without galleries', url: '/en/work/nura', ready: 'work-back' },
  { name: 'Project page with a single gallery', url: '/en/work/ionic-plugin-lab', ready: 'work-back' },
  { name: 'Case study page', url: '/en/case-studies/legacy-codebase-modernization', ready: 'case-title' },
  { name: 'Privacy notice', url: '/en/privacy', ready: 'footer-privacy' },
];

const SCREENS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
];

describe('Accessibility', () => {
  PAGES.forEach((page) => {
    describe(page.name, () => {
      SCREENS.forEach((screen) => {
        it(`has no WCAG A or AA violations on ${screen.name}`, () => {
          cy.viewport(screen.width, screen.height);
          cy.visit(page.url);
          byCy(page.ready).should('be.visible');

          expectNoA11yViolations();
        });
      });
    });
  });

  describe('Open menus', () => {
    it('has no violations with the language menu open', () => {
      cy.viewport(1440, 900);
      cy.visit('/en');
      byCy('lang-trigger').click();
      byCy('lang-menu').should('be.visible');

      expectNoA11yViolations();
    });

    it('has no violations with the mobile navigation open', () => {
      cy.viewport(375, 812);
      cy.visit('/en');
      byCy('nav-menu-toggle').click();
      byCy('nav-home').should('be.visible');

      expectNoA11yViolations();
    });
  });
});
