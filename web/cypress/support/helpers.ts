import 'cypress-axe';
import type { ElementContext } from 'axe-core';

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

/** Conformance levels the site commits to: WCAG 2.0 and 2.1, levels A and AA. */
const WCAG_TAGS: readonly string[] = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const AXE_SCRIPT_PATH = '/__cypress-axe/axe.min.js';

/**
 * Loads axe-core into the page as a script from the page's own origin. `cy.injectAxe` evaluates the library
 * as a string, which the site's content security policy blocks, while a same-origin script is allowed.
 */
const injectAxeFromPageOrigin = (): void => {
  cy.readFile<string>('node_modules/axe-core/axe.min.js', 'utf8', { log: false }).then((source) => {
    cy.intercept({ method: 'GET', pathname: AXE_SCRIPT_PATH }, { body: source, headers: { 'content-type': 'application/javascript' } });
    cy.window({ log: false }).then(
      (win) =>
        new Cypress.Promise<void>((resolve, reject) => {
          const script = win.document.createElement('script');
          script.src = AXE_SCRIPT_PATH;
          script.addEventListener('load', () => resolve());
          script.addEventListener('error', () => reject(new Error('axe-core could not be loaded from the page origin.')));
          win.document.head.appendChild(script);
        }),
    );
  });
};

/** Runs axe on the current page, or on a part of it, and fails with one line per violation. */
export const expectNoA11yViolations = (context?: ElementContext): void => {
  // Sections below the fold start faded out until scrolled into view, which skews contrast results.
  // Every visitor ends up in the revealed state, so that is the state worth checking.
  cy.document().then((doc) => {
    const style = doc.createElement('style');
    style.textContent = '.reveal-init, .reveal-init * { transition: none !important; }';
    doc.head.appendChild(style);
    doc.querySelectorAll('.reveal-init').forEach((element) => element.classList.add('revealed'));
  });
  injectAxeFromPageOrigin();
  cy.checkA11y(
    context,
    // Retrying lets transitions and scroll reveals settle before a violation is reported.
    { runOnly: { type: 'tag', values: [...WCAG_TAGS] }, retries: 2, interval: 500 },
    (violations) => {
      const summary = violations.map((violation) => `${violation.id} (${violation.impact ?? 'unknown'}): ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`);
      throw new Error(`Accessibility violations found:\n${summary.join('\n')}`);
    },
  );
};
