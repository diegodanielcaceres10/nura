import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AppShellComponent } from './app-shell.component';

describe('AppShellComponent', () => {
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
});
