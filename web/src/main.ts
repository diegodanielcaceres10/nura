import { LOCALE_ID } from '@angular/core';
import { loadTranslations } from '@angular/localize';
import { bootstrapApplication } from '@angular/platform-browser';
import { LocaleService } from './app/core/services/locale/locale.service';

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

const loadLocaleTranslations = async (locale: string): Promise<void> => {
  if (!isBrowser || locale === 'en') {
    return;
  }

  // The file name never changes, so ask the server whether a cached copy still matches the deployed version.
  const response = await fetch(`./assets/i18n/${locale}.json`, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Failed to load translations for locale "${locale}"`);
  }

  const translations = (await response.json()) as Record<string, string>;
  loadTranslations(translations);
};

const restoreSpaPathFromRedirect = (): void => {
  if (!isBrowser) {
    return;
  }

  const url = new URL(window.location.href);
  const redirectedPath = url.searchParams.get('p');
  if (!redirectedPath) {
    return;
  }

  const basePath = new URL(document.baseURI).pathname.replace(/\/$/, '');
  const normalizedRedirect = redirectedPath.startsWith('/') ? redirectedPath : `/${redirectedPath}`;
  const nextPath = `${basePath}${normalizedRedirect}`.replace(/\/{2,}/g, '/');

  url.searchParams.delete('p');
  const nextSearch = url.searchParams.toString();
  const finalUrl = `${nextPath}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
  window.history.replaceState({}, '', finalUrl);
};

const bootstrap = async (): Promise<void> => {
  if (isBrowser) {
    restoreSpaPathFromRedirect();
  }
  const locale = isBrowser ? LocaleService.resolveStartupLocale() : 'en';
  if (isBrowser) {
    LocaleService.syncLocalePath(locale);
    document.documentElement.lang = locale;
    const localizeGlobal = globalThis as typeof globalThis & { $localize?: { locale?: string } };
    if (!localizeGlobal.$localize) {
      localizeGlobal.$localize = {};
    }
    localizeGlobal.$localize.locale = locale;
  }

  await loadLocaleTranslations(locale);
  const { appConfig } = await import('./app/app.config');
  const { AppShellComponent } = await import('./app/core/shell/app-shell.component');
  const providers = [...(appConfig.providers ?? []), { provide: LOCALE_ID, useValue: locale }];
  await bootstrapApplication(AppShellComponent, { ...appConfig, providers });
};

bootstrap().catch((err) => console.error(err));
