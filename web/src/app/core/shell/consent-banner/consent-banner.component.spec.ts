import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ConsentService } from '../../services/consent/consent.service';
import { ConsentBannerComponent } from './consent-banner.component';

describe('ConsentBannerComponent', () => {
  let fixture: ComponentFixture<ConsentBannerComponent>;
  let consent: ConsentService;

  const host = (): HTMLElement => fixture.nativeElement;
  const buttons = (): HTMLButtonElement[] => [...host().querySelectorAll('button')];

  const click = async (label: string): Promise<void> => {
    buttons()
      .find((button) => button.textContent?.trim() === label)
      ?.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    consent = TestBed.inject(ConsentService);
    fixture = TestBed.createComponent(ConsentBannerComponent);
    await TestBed.inject(Router).navigateByUrl('/en');
    await fixture.whenStable();
  });

  it.each(['/', '/?lang=de'])('stays hidden on the language selector at %s', async (url) => {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();

    expect(host().querySelector('section')).toBeNull();
  });

  it('asks for consent in a named region that screen readers announce', () => {
    expect(host().getAttribute('aria-live')).toBe('polite');
    expect(host().querySelector('section')?.getAttribute('aria-label')).toBe('Analytics consent');
    expect(host().textContent).toContain('Nothing is sent unless you accept.');
  });

  it('links to the privacy notice before the visitor decides', () => {
    expect(host().querySelector('a')?.getAttribute('href')).toBe('/en/privacy');
  });

  it('offers rejecting and accepting as equal buttons', () => {
    expect(buttons().map((button) => button.textContent?.trim())).toEqual(['Reject', 'Accept']);
    expect(new Set(buttons().map((button) => `${button.type} ${button.className}`)).size).toBe(1);
  });

  it.each([
    ['Accept', 'granted'],
    ['Reject', 'denied'],
  ])('records the choice and closes on %s', async (label, choice) => {
    await click(label);

    expect(consent.choice()).toBe(choice);
    expect(host().querySelector('section')).toBeNull();
  });

  it('shows again when the visitor reopens the choice', async () => {
    await click('Reject');

    consent.openPrompt();
    await fixture.whenStable();

    expect(buttons()).toHaveLength(2);
  });
});
