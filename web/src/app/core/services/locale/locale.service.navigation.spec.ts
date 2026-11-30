import { Injector, runInInjectionContext } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLocale, LocaleService } from './locale.service';
import {
  cleanupLocaleTestState,
  createService,
  redirectTarget,
  resetLocaleTestState,
  setBrowserLanguages,
  setUrl,
  stubNavigation,
} from './locale.service.spec-helpers';

describe('LocaleService URL behavior', () => {
  beforeEach(resetLocaleTestState);

  afterEach(cleanupLocaleTestState);

  describe('changeLocale', () => {
    it.each<[string, string, string]>([
      ['/', 'en', '/en/'],
      ['/about', 'en', '/en/about'],
      ['/pt/about', 'en', '/en/about'],
      ['/pt', 'en', '/en/'],
      ['/', 'pt-BR', '/pt/'],
      ['/', 'it-IT', '/it/'],
      ['/', 'de-DE', '/de/'],
      ['/', 'fr-FR', '/fr/'],
      ['/', 'nl-NL', '/nl/'],
      ['/', 'pl-PL', '/pl/'],
      ['/', 'ja-JP', '/es/'],
    ])('from %s to %s redirects to %s', (from, locale, expectedPath) => {
      setUrl(from);
      const assign = stubNavigation();

      createService().changeLocale(locale);

      expect(redirectTarget(assign).pathname).toBe(expectedPath);
    });

    it('drops the lang param and keeps the other params and the hash', () => {
      setUrl('/about?lang=pt&utm=1#top');
      const assign = stubNavigation();

      createService().changeLocale('en');

      const target = redirectTarget(assign);
      expect(target.pathname).toBe('/en/about');
      expect(target.search).toBe('?utm=1');
      expect(target.hash).toBe('#top');
    });
  });

  describe('syncLocalePath', () => {
    it('adds the locale segment, drops the lang param and keeps the other params and the hash', () => {
      setUrl('/about?lang=pt&utm=1#section');

      LocaleService.syncLocalePath('pt');

      expect(window.location.pathname).toBe('/pt/about');
      expect(window.location.search).toBe('?utm=1');
      expect(window.location.hash).toBe('#section');
    });

    it('replaces a different locale segment', () => {
      setUrl('/en/about');

      LocaleService.syncLocalePath('pt');

      expect(window.location.pathname).toBe('/pt/about');
    });

    it.each(['/pt/about', '/pt/'])('does not rewrite the URL when %s is already correct', (url) => {
      setUrl(url);
      const replaceState = vi.spyOn(window.history, 'replaceState');

      LocaleService.syncLocalePath('pt');

      expect(replaceState).not.toHaveBeenCalled();
    });

    it('leaves the landing page without a locale untouched', () => {
      const replaceState = vi.spyOn(window.history, 'replaceState');

      LocaleService.syncLocalePath('es');

      expect(replaceState).not.toHaveBeenCalled();
      expect(window.location.pathname).toBe('/');
    });

    it('falls back to the default locale for an unsupported value', () => {
      setUrl('/about');

      LocaleService.syncLocalePath('ja' as AppLocale);

      expect(window.location.pathname).toBe('/es/about');
    });
  });

  describe('with a non-root base href', () => {
    let base: HTMLBaseElement;

    beforeEach(() => {
      base = document.createElement('base');
      base.setAttribute('href', '/nura/');
      document.head.appendChild(base);
    });

    afterEach(() => {
      base.remove();
    });

    it('reads the locale segment that follows the base path', () => {
      setUrl('/nura/pt/about');
      setBrowserLanguages(['en-US']);

      expect(LocaleService.resolveStartupLocale()).toBe('pt');
    });

    it('syncLocalePath inserts the locale after the base path', () => {
      setUrl('/nura/about');

      LocaleService.syncLocalePath('pt');

      expect(window.location.pathname).toBe('/nura/pt/about');
    });

    it('syncLocalePath replaces an existing locale segment and keeps the base path', () => {
      setUrl('/nura/es/about');

      LocaleService.syncLocalePath('en');

      expect(window.location.pathname).toBe('/nura/en/about');
    });

    it('changeLocale keeps the base path', () => {
      setUrl('/nura/pt/about');
      const assign = stubNavigation();

      createService().changeLocale('en');

      expect(redirectTarget(assign).pathname).toBe('/nura/en/about');
    });

    it('syncLocalePath leaves a URL outside the base untouched', () => {
      setUrl('/other/path');
      const replaceState = vi.spyOn(window.history, 'replaceState');

      LocaleService.syncLocalePath('pt');

      expect(replaceState).not.toHaveBeenCalled();
      expect(window.location.pathname).toBe('/other/path');
    });

    it('changeLocale sends a URL outside the base to the locale landing under the base', () => {
      setUrl('/other/path');
      const assign = stubNavigation();

      createService().changeLocale('pt');

      expect(redirectTarget(assign).pathname).toBe('/nura/pt/');
    });
  });

  describe('without a browser window (SSR)', () => {
    let SsrLocaleService: typeof LocaleService;

    beforeEach(async () => {
      vi.resetModules();
      vi.stubGlobal('window', undefined);
      ({ LocaleService: SsrLocaleService } = await import('./locale.service'));
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      vi.resetModules();
    });

    it('resolveStartupLocale returns the default locale without reading the URL', () => {
      history.replaceState({}, '', '/pt?lang=en');

      expect(SsrLocaleService.resolveStartupLocale()).toBe('es');
    });

    it('syncLocalePath does not touch the browser history', () => {
      history.replaceState({}, '', '/about');
      const replaceSpy = vi.spyOn(history, 'replaceState');

      SsrLocaleService.syncLocalePath('pt');

      expect(replaceSpy).not.toHaveBeenCalled();
    });

    it('changeLocale returns without touching window', () => {
      const injector = Injector.create({ providers: [{ provide: DOCUMENT, useValue: document }] });
      const service = runInInjectionContext(injector, () => new SsrLocaleService());

      expect(() => service.changeLocale('pt')).not.toThrow();
    });
  });
});
