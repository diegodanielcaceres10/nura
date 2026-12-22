import { byCy, expectNoHorizontalOverflow, VIEWPORTS } from '../support/helpers';

// Each page is ready once its main landmark is on screen.
const PAGES = [
  { name: 'Home in English', url: '/en', ready: 'home' },
  { name: 'Home in German, which has the longest words', url: '/de', ready: 'home' },
  { name: 'Project page of an AI-assisted project', url: '/en/work/luma', ready: 'work-back' },
  { name: 'Project page of a project without galleries', url: '/en/work/nura', ready: 'work-back' },
  { name: 'Case study page', url: '/en/case-studies/legacy-codebase-modernization', ready: 'case-title' },
];

describe('Layout', () => {
  PAGES.forEach((page) => {
    describe(page.name, () => {
      VIEWPORTS.forEach((viewport) => {
        it(`does not scroll sideways on ${viewport.name}`, () => {
          cy.viewport(viewport.width, viewport.height);
          cy.visit(page.url);

          byCy(page.ready).should('be.visible');

          expectNoHorizontalOverflow();
        });
      });
    });
  });
});
