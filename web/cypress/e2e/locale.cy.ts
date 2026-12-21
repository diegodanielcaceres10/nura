import { byCy, SUPPORTED_LOCALES, visitWithBrowserLanguages } from '../support/helpers';

// The selector page waits before redirecting, so the first URL change needs more than the default timeout.
const REDIRECT_TIMEOUT_MS = 10000;

const localeHome = (locale: string): RegExp => new RegExp(`^/${locale}/?$`);

const anyLocaleHome = localeHome(`(${SUPPORTED_LOCALES.join('|')})`);

const expectLocalePage = (locale: string): void => {
  cy.location('pathname', { timeout: REDIRECT_TIMEOUT_MS }).should('match', localeHome(locale));
  cy.get('html').should('have.attr', 'lang', locale);
  byCy('home').should('be.visible');
};

describe('Locale routing', () => {
  describe('from the root URL', () => {
    it('opens the language the browser prefers', () => {
      visitWithBrowserLanguages('/', ['pt-BR', 'en']);

      expectLocalePage('pt');
    });

    it('skips unsupported browser languages and uses the next supported one', () => {
      visitWithBrowserLanguages('/', ['ja-JP', 'de-DE']);

      expectLocalePage('de');
    });

    it('falls back to Spanish when no browser language is supported', () => {
      visitWithBrowserLanguages('/', ['ja-JP', 'ko-KR']);

      expectLocalePage('es');
    });

    it('lets the lang query parameter win over the browser language', () => {
      visitWithBrowserLanguages('/?lang=de', ['pt-BR']);

      expectLocalePage('de');
    });
  });

  describe('with a locale in the URL', () => {
    SUPPORTED_LOCALES.forEach((locale) => {
      it(`renders the home in "${locale}" with links that stay in that language`, () => {
        cy.visit(`/${locale}`);

        expectLocalePage(locale);
        byCy('home-cta-primary').should('have.attr', 'href').and('match', new RegExp(`^/${locale}/?#case-study$`));
      });
    });
  });

  describe('with a URL that matches no page', () => {
    // The development server redirects on the server, where the browser language is unknown, so these
    // two tests only check where the visitor lands. Choosing the language from the browser is covered by
    // the unit specs of the redirect and by the root URL tests above.
    ['/foo', '/xx'].forEach((url) => {
      it(`lands on the home of a supported language (${url})`, () => {
        visitWithBrowserLanguages(url, ['en-US']);

        cy.location('pathname', { timeout: REDIRECT_TIMEOUT_MS })
          .should('match', anyLocaleHome)
          .then((pathname) => {
            const locale = pathname.replace(/\//g, '');
            cy.get('html').should('have.attr', 'lang', locale);
          });
        byCy('home').should('be.visible');
      });
    });

    it('keeps the language and drops the unknown page (/es/foo)', () => {
      visitWithBrowserLanguages('/es/foo', ['en-US']);

      expectLocalePage('es');
    });
  });

  describe('language menu', () => {
    beforeEach(() => {
      cy.visit('/en');
      byCy('lang-trigger').click();
    });

    it('lists every supported language and marks the current one', () => {
      byCy('lang-menu').should('be.visible');
      cy.get('[data-cy^="lang-option-"]').should('have.length', SUPPORTED_LOCALES.length);
      byCy('lang-option-en').should('have.attr', 'aria-selected', 'true');
      byCy('lang-option-es').should('have.attr', 'aria-selected', 'false');
    });

    it('switches the language of the home', () => {
      byCy('lang-option-es').click();

      expectLocalePage('es');
      byCy('home-name').should('contain.text', 'Diego Daniel');
    });

    it('closes with Escape and gives the focus back to the trigger', () => {
      byCy('lang-menu').should('be.visible');

      cy.get('body').type('{esc}');

      byCy('lang-menu').should('not.exist');
      byCy('lang-trigger').should('have.focus');
    });
  });

  it('keeps the visitor on the same page when the language changes', () => {
    cy.visit('/en/case-studies/cloud-storage-migration');

    byCy('lang-trigger').click();
    byCy('lang-option-pt').click();

    cy.location('pathname').should('eq', '/pt/case-studies/cloud-storage-migration');
    cy.get('html').should('have.attr', 'lang', 'pt');
    byCy('case-title').should('be.visible');
  });
});
