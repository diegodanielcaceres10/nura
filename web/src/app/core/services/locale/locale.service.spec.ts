import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocaleService } from './locale.service';
import { cleanupLocaleTestState, createService, resetLocaleTestState, setBrowserLanguages, setUrl } from './locale.service.spec-helpers';

/**
 * Startup locale selection and normalization, and reading the current locale from the document.
 */
describe('LocaleService', () => {
  beforeEach(resetLocaleTestState);

  afterEach(cleanupLocaleTestState);

  describe('resolveStartupLocale', () => {
    it.each<[string, string]>([
      ['/pt', 'pt'],
      ['/it', 'it'],
      ['/de', 'de'],
      ['/fr', 'fr'],
      ['/nl', 'nl'],
      ['/pl', 'pl'],
      ['/en/', 'en'],
      ['/en/work/3', 'en'],
    ])('reads the locale from the first path segment (%s)', (url, expected) => {
      setUrl(url);

      expect(LocaleService.resolveStartupLocale()).toBe(expected);
    });

    it('prefers the path locale over the query param and the browser language', () => {
      setUrl('/pt?lang=es');
      setBrowserLanguages(['en-US']);

      expect(LocaleService.resolveStartupLocale()).toBe('pt');
    });

    it('prefers the query param over the browser language', () => {
      setUrl('/?lang=pt');
      setBrowserLanguages(['en-US']);

      expect(LocaleService.resolveStartupLocale()).toBe('pt');
    });

    it.each<[string, string]>([
      ['pt-BR', 'pt'],
      ['it-IT', 'it'],
      ['de-AT', 'de'],
      ['fr-CA', 'fr'],
      ['nl-BE', 'nl'],
      ['pl-PL', 'pl'],
      ['EN', 'en'],
    ])('normalizes the query param value %s', (value, expected) => {
      setUrl(`/?lang=${value}`);

      expect(LocaleService.resolveStartupLocale()).toBe(expected);
    });

    it('skips an unsupported query param and uses the browser language', () => {
      setUrl('/?lang=ja');
      setBrowserLanguages(['pt-BR']);

      expect(LocaleService.resolveStartupLocale()).toBe('pt');
    });

    it('falls back to the default when the query param and the browser language are both unsupported', () => {
      setUrl('/?lang=ja');
      setBrowserLanguages(['ja-JP']);

      expect(LocaleService.resolveStartupLocale()).toBe('es');
    });

    it('ignores a first path segment that is not a locale and uses the browser language', () => {
      setUrl('/about');
      setBrowserLanguages(['pt-BR']);

      expect(LocaleService.resolveStartupLocale()).toBe('pt');
    });

    describe('browser language', () => {
      it.each<[string[], string]>([
        [['pt-BR', 'pt'], 'pt'],
        [['it-IT', 'en-US'], 'it'],
        [['de-DE', 'pt-BR'], 'de'],
        [['fr-FR', 'en-US'], 'fr'],
        [['nl-NL', 'en-US'], 'nl'],
        [['pl-PL', 'en-US'], 'pl'],
        [['ja-JP', 'pt-BR'], 'pt'],
        [['en-US', 'pt-BR'], 'en'],
        [['PT-br'], 'pt'],
      ])('picks the first supported language of %j', (languages, expected) => {
        setBrowserLanguages(languages);

        expect(LocaleService.resolveStartupLocale()).toBe(expected);
      });

      it('uses navigator.language when navigator.languages is empty', () => {
        setBrowserLanguages([], 'pt-BR');

        expect(LocaleService.resolveStartupLocale()).toBe('pt');
      });

      it('falls back to the default when no browser language is supported', () => {
        setBrowserLanguages(['ja-JP']);

        expect(LocaleService.resolveStartupLocale()).toBe('es');
      });

      it('falls back to the default when the browser reports nothing', () => {
        expect(LocaleService.resolveStartupLocale()).toBe('es');
      });
    });
  });

  describe('getCurrentLocale', () => {
    it.each<[string, string]>([
      ['pt-BR', 'pt'],
      ['it-IT', 'it'],
      ['de-CH', 'de'],
      ['fr-BE', 'fr'],
      ['nl-NL', 'nl'],
      ['pl-PL', 'pl'],
      ['EN', 'en'],
      ['  pt ', 'pt'],
      ['ja-JP', 'es'],
      ['', 'es'],
    ])('maps <html lang="%s"> to %s', (lang, expected) => {
      document.documentElement.lang = lang;

      expect(createService().getCurrentLocale()).toBe(expected);
    });

    it('falls back to the default when the document has no documentElement', () => {
      expect(createService({}).getCurrentLocale()).toBe('es');
    });
  });

});
