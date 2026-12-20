/** Selects an element by its `data-cy` hook, which is stable across restyles. */
export const byCy = (hook: string): Cypress.Chainable<JQuery<HTMLElement>> => cy.get(`[data-cy="${hook}"]`);

/** Viewports the layout is designed for: desktop, tablet and phone. */
export const VIEWPORTS: readonly { name: string; width: number; height: number }[] = [
  { name: 'Desktop (1440x900)', width: 1440, height: 900 },
  { name: 'Tablet (768x1024)', width: 768, height: 1024 },
  { name: 'Mobile (375x812)', width: 375, height: 812 },
];

/** Fails when the page can be scrolled sideways. */
export const expectNoHorizontalOverflow = (): void => {
  cy.document().then((doc) => {
    expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth);
  });
};
