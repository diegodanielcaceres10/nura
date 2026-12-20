/** Languages the site is published in. */
export const SUPPORTED_LOCALES: readonly string[] = ['de', 'en', 'es', 'fr', 'it', 'nl', 'pl', 'pt'];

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

/** Visits a URL as a browser configured with the given languages, most preferred first. */
export const visitWithBrowserLanguages = (url: string, languages: readonly string[]): void => {
  cy.visit(url, {
    onBeforeLoad: (win) => {
      Object.defineProperty(win.navigator, 'languages', { value: languages, configurable: true });
      Object.defineProperty(win.navigator, 'language', { value: languages[0], configurable: true });
    },
  });
};

/** Waits until some part of the element is inside the viewport, which allows for smooth scrolling. */
export const expectInViewport = (selector: string): void => {
  cy.window().then((win) => {
    cy.get(selector).should(($element) => {
      const { top, bottom } = $element[0]!.getBoundingClientRect();
      expect(bottom, 'bottom edge').to.be.greaterThan(0);
      expect(top, 'top edge').to.be.lessThan(win.innerHeight);
    });
  });
};
