import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConsentService } from './consent.service';

const STORAGE_KEY = 'nura.analytics-consent';
const NOW = new Date(2026, 0, 15, 12);

const store = (value: string): void => localStorage.setItem(STORAGE_KEY, value);

const createService = (platformId?: string): ConsentService => {
  TestBed.configureTestingModule({ providers: platformId ? [{ provide: PLATFORM_ID, useValue: platformId }] : [] });
  return TestBed.inject(ConsentService);
};

describe('ConsentService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('asks a new visitor and records no choice', () => {
    const service = createService();

    expect(service.choice()).toBeNull();
    expect(service.isPromptOpen()).toBe(true);
  });

  it.each([
    ['granted', 'accept'],
    ['denied', 'reject'],
  ] as const)('stores %s with its date and closes the prompt on %s', (choice, action) => {
    const service = createService();

    service[action]();

    expect(service.choice()).toBe(choice);
    expect(service.isPromptOpen()).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify({ choice, decidedAt: NOW.getTime() }));
  });

  it.each([
    ['23 months', new Date(2024, 1, 15, 12), 'granted', false],
    ['24 months', new Date(2024, 0, 15, 12), null, true],
  ])('handles a choice made %s ago', (_age, decidedAt, expected, prompts) => {
    store(JSON.stringify({ choice: 'granted', decidedAt: decidedAt.getTime() }));

    const service = createService();

    expect(service.choice()).toBe(expected);
    expect(service.isPromptOpen()).toBe(prompts);
  });

  it.each(['not json', 'null', '{"choice":"maybe","decidedAt":1}', '{"choice":"granted"}'])('asks again when the stored value is %s', (value) => {
    store(value);

    expect(createService().choice()).toBeNull();
  });

  it('removes the opt-in that the old script recorded without asking', () => {
    localStorage.setItem('analytics_opt_in', 'accepted');

    createService();

    expect(localStorage.getItem('analytics_opt_in')).toBeNull();
  });

  it('keeps the choice for the session when storage fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const service = createService();

    service.accept();

    expect(service.choice()).toBe('granted');
  });

  it('does not prompt with Do Not Track, but lets the visitor open the prompt', () => {
    vi.stubGlobal('doNotTrack', '1');
    const service = createService();
    expect(service.isPromptOpen()).toBe(false);

    service.openPrompt();

    expect(service.isPromptOpen()).toBe(true);
  });

  it('never prompts on the server', () => {
    expect(createService('server').isPromptOpen()).toBe(false);
  });
});
