import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingPage } from './loading.page';
import { beforeEach, describe, expect, it } from 'vitest';

describe('LoadingPage', () => {
  let fixture: ComponentFixture<LoadingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingPage);
    fixture.detectChanges();
  });

  it('should expose an accessible loading status', () => {
    const status = fixture.nativeElement.querySelector('[role="status"]');

    expect(status?.getAttribute('aria-label')).toBe('Loading Experience');
    expect(status?.getAttribute('aria-live')).toBe('polite');
  });

  it('should render the centered Obsidian Cyan loader card', () => {
    const section = fixture.nativeElement.querySelector('.loading');
    const container = fixture.nativeElement.querySelector('.loading__container');
    expect(section).toBeTruthy();
    expect(container).toBeTruthy();
  });

  it('should render the ambient backdrop', () => {
    const backdrop = fixture.nativeElement.querySelector('.loading__backdrop');
    expect(backdrop).toBeTruthy();
  });

  it('should render the orbital precision SVG indicator', () => {
    const orbit = fixture.nativeElement.querySelector('.loading__orbit-svg');
    expect(orbit).toBeTruthy();
  });

  it('should render the light isologo', () => {
    const img = fixture.nativeElement.querySelector('.loading__logo') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toContain('isologo-light.png');
  });

  it('should render the brand signature logo', () => {
    const signature = fixture.nativeElement.querySelector('.loading__signature-img') as HTMLImageElement | null;
    expect(signature).toBeTruthy();
    expect(signature?.getAttribute('src')).toContain('logo.png');
    expect(signature?.getAttribute('alt')).toBe('Diego Daniel Caceres');
  });

  it('should render the progress track and shimmer beam', () => {
    const track = fixture.nativeElement.querySelector('.loading__progress-track');
    const beam = fixture.nativeElement.querySelector('.loading__progress-beam');
    expect(track).toBeTruthy();
    expect(beam).toBeTruthy();
  });

  it('should maintain language__spinner selector compatibility', () => {
    const spinner = fixture.nativeElement.querySelector('.language__spinner');
    expect(spinner).toBeTruthy();
  });
});
