import { byCy, SUPPORTED_LOCALES } from '../support/helpers';

const MIN_PARAGRAPH_LENGTH = 40;

describe('Home content', () => {
  SUPPORTED_LOCALES.forEach((locale) => {
    it(`shows the description as clean paragraphs in "${locale}"`, () => {
      cy.visit(`/${locale}`);

      byCy('home-paragraph')
        .should('have.length', 3)
        .each(($paragraph) => {
          const text = $paragraph.text().trim();

          expect(text).to.have.length.greaterThan(MIN_PARAGRAPH_LENGTH);
          expect(text).not.to.match(/\\n|HOME_DESCRIPTION/);
        });
    });
  });

  it('reveals every metric once it scrolls into view', () => {
    cy.visit('/en');

    byCy('home-metric').should('have.length', 4);
    byCy('home-metric').each(($metric) => {
      cy.wrap($metric).scrollIntoView().should('have.css', 'opacity', '1');
    });
  });
});
