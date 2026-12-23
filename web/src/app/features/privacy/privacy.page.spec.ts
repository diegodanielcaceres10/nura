import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { PrivacyPage } from './privacy.page';

describe('PrivacyPage', () => {
  let fixture: ComponentFixture<PrivacyPage>;

  const host = (): HTMLElement => fixture.nativeElement;
  const texts = (selector: string): string[] => [...host().querySelectorAll(selector)].map((element) => element.textContent?.trim() ?? '');

  beforeEach(async () => {
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(PrivacyPage);
    await fixture.whenStable();
  });

  it('explains every point of the notice under its own heading', () => {
    expect(texts('h1')).toEqual(['Privacy notice']);
    expect(texts('.privacy h2')).toEqual(['Who is responsible', 'What is collected', 'Why it is collected', 'Cookies and retention', 'Who receives the data', 'Your rights']);
    expect(host().textContent).toContain('Only if you accept');
    expect(host().textContent).toContain('14 months');
  });

  it('gives an email address to exercise rights', () => {
    expect(host().querySelector('.privacy a[href^="mailto:"]')?.getAttribute('href')).toBe('mailto:diegodanielcaceres10@gmail.com');
  });

  it('links back to the home page in the current language', () => {
    expect(host().querySelector('.privacy__back')?.getAttribute('href')).toBe('/en');
  });
});
