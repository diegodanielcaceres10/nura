import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConsentService } from '../../../core/services/consent/consent.service';
import { FooterComponent } from './footer-component';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    vi.stubGlobal('$localize', (message: string | TemplateStringsArray) => {
      return typeof message === 'string' ? message : (message[0] ?? '');
    });

    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  it('links to the privacy notice in the current language', () => {
    expect(fixture.nativeElement.querySelector('[data-cy="footer-privacy"]')?.getAttribute('href')).toMatch(/^\/[a-z]{2}\/privacy$/);
  });

  it('reopens the consent choice from the cookie settings button', () => {
    const consent = TestBed.inject(ConsentService);
    consent.reject();

    fixture.nativeElement.querySelector('[data-cy="footer-consent-settings"]')?.click();

    expect(consent.isPromptOpen()).toBe(true);
    localStorage.clear();
  });

  it('should expose an accessible footer landmark', () => {
    const footer = fixture.nativeElement.querySelector('footer');

    expect(footer?.getAttribute('role')).toBe('contentinfo');
    expect(footer?.getAttribute('aria-label')).toBe('Site Footer');
  });

  it('should render footer element', () => {
    const footerElement = fixture.nativeElement.querySelector('footer');
    expect(footerElement).toBeTruthy();
  });

  it('should render footer container', () => {
    const footerContainer = fixture.nativeElement.querySelector('.footer');
    expect(footerContainer).toBeTruthy();
  });

  it('should render glowing horizon and ambient beam', () => {
    const horizon = fixture.nativeElement.querySelector('.footer__horizon');
    const beam = fixture.nativeElement.querySelector('.footer__horizon-beam');
    expect(horizon).toBeTruthy();
    expect(beam).toBeTruthy();
  });

  it('should render status indicator and copyright', () => {
    const copyright = fixture.nativeElement.querySelector('.footer__copyright');
    expect(copyright?.textContent).toContain('2026');
    expect(copyright?.textContent).toContain('Diego Daniel Caceres');
  });

  it('should maintain backward compatibility for footer_copyright selector', () => {
    const legacyCopyright = fixture.nativeElement.querySelector('.footer_copyright');
    expect(legacyCopyright).toBeTruthy();
  });
});
