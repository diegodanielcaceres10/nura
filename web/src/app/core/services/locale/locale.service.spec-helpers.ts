import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, vi } from 'vitest';
import { LocaleService } from './locale.service';

export const setUrl = (url: string): void => window.history.replaceState({}, '', url);

export const setBrowserLanguages = (languages: string[], language = languages[0] ?? ''): void => {
  vi.stubGlobal('navigator', { languages, language });
};

export const stubNavigation = () => {
  const assign = vi.fn<(url: string) => void>();
  const { href, origin, pathname, search, hash } = window.location;
  vi.stubGlobal('location', { href, origin, pathname, search, hash, assign });
  return assign;
};

export const redirectTarget = (assign: ReturnType<typeof stubNavigation>): URL => {
  expect(assign).toHaveBeenCalledTimes(1);
  const [url] = assign.mock.calls[0] ?? [];
  if (!url) {
    throw new Error('Expected navigation to include a URL');
  }
  return new URL(url);
};

export const createService = (doc: unknown = document): LocaleService => {
  TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: doc }] });
  return TestBed.inject(LocaleService);
};

export const resetLocaleTestState = (): void => {
  setUrl('/');
  document.documentElement.lang = '';
  TestBed.resetTestingModule();
  setBrowserLanguages([]);
};

export const cleanupLocaleTestState = (): void => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
};
