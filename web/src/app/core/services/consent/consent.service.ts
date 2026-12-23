import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type ConsentChoice = 'granted' | 'denied';

const STORAGE_KEY = 'nura.analytics-consent';
// Written by the former script on the first interaction, so it never was real consent.
const LEGACY_STORAGE_KEY = 'analytics_opt_in';
const VALIDITY_MONTHS = 24;

@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly choiceState = signal<ConsentChoice | null>(this.restore());
  private readonly promptState = signal(this.isBrowser && this.choiceState() === null && !this.hasDoNotTrack());

  readonly choice = this.choiceState.asReadonly();
  readonly isPromptOpen = this.promptState.asReadonly();

  accept(): void {
    this.decide('granted');
  }

  reject(): void {
    this.decide('denied');
  }

  openPrompt(): void {
    this.promptState.set(true);
  }

  private decide(choice: ConsentChoice): void {
    this.choiceState.set(choice);
    this.promptState.set(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, decidedAt: Date.now() }));
    } catch {
      // Storage can be blocked or full: the choice then lasts until the page is closed.
    }
  }

  private restore(): ConsentChoice | null {
    if (!this.isBrowser) return null;

    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      return this.readValidChoice(stored);
    } catch {
      // Unreadable storage counts as no decision, so the visitor is asked again.
      return null;
    }
  }

  private readValidChoice(stored: unknown): ConsentChoice | null {
    if (typeof stored !== 'object' || stored === null || !('choice' in stored) || !('decidedAt' in stored)) return null;

    const { choice, decidedAt } = stored;
    if ((choice !== 'granted' && choice !== 'denied') || typeof decidedAt !== 'number') return null;

    const expiresAt = new Date(decidedAt);
    expiresAt.setMonth(expiresAt.getMonth() + VALIDITY_MONTHS);
    return Date.now() < expiresAt.getTime() ? choice : null;
  }

  private hasDoNotTrack(): boolean {
    const signals: unknown[] = [navigator.doNotTrack, Reflect.get(window, 'doNotTrack'), Reflect.get(navigator, 'msDoNotTrack')];
    return signals.includes('1') || signals.includes('yes');
  }
}
