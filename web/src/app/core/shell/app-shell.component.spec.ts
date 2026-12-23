import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppShellComponent } from './app-shell.component';

const scripts = () => document.querySelectorAll('script[src*="googletagmanager"]');

// Spec files share the browser storage and document, so nothing may leak in or out of these tests.
const resetAnalytics = (): void => {
  localStorage.clear();
  scripts().forEach((script) => script.remove());
  delete window.dataLayer;
};

describe('AppShellComponent', () => {
  beforeEach(resetAnalytics);
  afterEach(resetAnalytics);

  it('renders a skip link before the routed page content', async () => {
    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture: ComponentFixture<AppShellComponent> = TestBed.createComponent(AppShellComponent);

    fixture.detectChanges();

    const skipLink = fixture.nativeElement.querySelector('.skip-link') as HTMLAnchorElement;
    const outlet = fixture.nativeElement.querySelector('router-outlet');

    expect(skipLink.getAttribute('href')).toBe('#main-content');
    expect(skipLink.textContent?.trim()).toBe('Skip to main content');
    expect(skipLink.compareDocumentPosition(outlet) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  describe('analytics consent', () => {
    const render = async (): Promise<HTMLElement> => {
      TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
      const fixture = TestBed.createComponent(AppShellComponent);
      await TestBed.inject(Router).navigateByUrl('/en');
      await fixture.whenStable();
      return fixture.nativeElement;
    };

    it('asks a new visitor before loading Analytics', async () => {
      const host = await render();

      expect(host.querySelector('app-consent-banner section')).not.toBeNull();
      expect(scripts()).toHaveLength(0);
    });

    it('starts Analytics for a visitor who had accepted', async () => {
      localStorage.setItem('nura.analytics-consent', JSON.stringify({ choice: 'granted', decidedAt: Date.now() }));

      await render();

      expect(scripts()).toHaveLength(1);
    });
  });
});
