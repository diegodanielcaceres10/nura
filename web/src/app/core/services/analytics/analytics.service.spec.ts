import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../../environments/environment';
import { ConsentService } from '../consent/consent.service';
import { AnalyticsService } from './analytics.service';

const DISABLE_FLAG = `ga-disable-${environment.analyticsId}`;

const scripts = (): HTMLScriptElement[] => [...document.querySelectorAll<HTMLScriptElement>('script[src*="googletagmanager"]')];
const commands = (): unknown[][] => (window.dataLayer ?? []).map((entry) => Array.from(entry));

const start = (platformId?: string): ConsentService => {
  TestBed.configureTestingModule({ providers: platformId ? [{ provide: PLATFORM_ID, useValue: platformId }] : [] });
  TestBed.inject(AnalyticsService);
  TestBed.tick();
  return TestBed.inject(ConsentService);
};

const decide = (consent: ConsentService, action: 'accept' | 'reject'): void => {
  consent[action]();
  TestBed.tick();
};

describe('AnalyticsService', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    scripts().forEach((script) => script.remove());
    delete window.dataLayer;
    Reflect.deleteProperty(window, DISABLE_FLAG);
  });

  it('loads nothing before the visitor decides or after a rejection', () => {
    const consent = start();
    decide(consent, 'reject');

    expect(scripts()).toHaveLength(0);
    expect(window.dataLayer).toBeUndefined();
  });

  it('loads Google Analytics and configures the property once accepted', () => {
    decide(start(), 'accept');

    expect(scripts().map((script) => script.src)).toEqual([`https://www.googletagmanager.com/gtag/js?id=${environment.analyticsId}`]);
    expect(commands()).toEqual([
      ['js', expect.any(Date)],
      ['config', environment.analyticsId, { send_page_view: true }],
    ]);
  });

  it('disables tracking on withdrawal and resumes without loading twice', () => {
    const consent = start();
    decide(consent, 'accept');

    decide(consent, 'reject');
    expect(Reflect.get(window, DISABLE_FLAG)).toBe(true);

    decide(consent, 'accept');
    expect(Reflect.get(window, DISABLE_FLAG)).toBe(false);
    expect(scripts()).toHaveLength(1);
  });

  it('deletes Analytics cookies, and only those, while there is no consent', () => {
    document.cookie = '_ga=1; path=/';
    document.cookie = '_ga_ABC123=1; path=/';
    document.cookie = 'theme=dark; path=/';

    start();

    expect(document.cookie).toBe('theme=dark');
    document.cookie = 'theme=; path=/; max-age=0';
  });

  it('does nothing on the server', () => {
    decide(start('server'), 'accept');

    expect(scripts()).toHaveLength(0);
  });
});
