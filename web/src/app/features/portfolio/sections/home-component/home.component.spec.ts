/**
 * HomeComponent spec.
 *
 * Guarantees: the hero keeps its heading, localized CTA links and portrait image,
 * and shows the headline case-study figures without rendering the case studies themselves.
 * The CI/CD, recurring bugs, file traffic cost and codebase metrics link to their case pages without altering the metric layout.
 * The hero description pitches B2B product modernization in three paragraphs, one per blank-line separated block of the copy.
 * Validates: DOM output only (headings, hrefs, alt text, metric values and labels).
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MESSAGES } from '../../../../core/i18n/messages';
import { CaseStudiesService } from '../../../../core/services/case-studies/case-studies.service';
import { LocaleService } from '../../../../core/services/locale/locale.service';
// Static import on purpose: specs run without isolation, so importing the component under the $localize stub
// would evaluate MESSAGES with raw ICU ids and break every spec that runs after this one.
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let localeService: { getCurrentLocale: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    vi.stubGlobal('$localize', (message: string | TemplateStringsArray) => (typeof message === 'string' ? message : (message[0] ?? '')));

    localeService = {
      getCurrentLocale: vi.fn(() => 'en'),
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{ provide: LocaleService, useValue: localeService }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be defined', () => {
    expect(component).toBeDefined();
  });

  it('should render the main content', () => {
    const native = fixture.nativeElement as HTMLElement;

    expect(native.querySelector('.home__title-name')?.textContent?.replace(/\s+/g, ' ').trim()).toContain('Diego Daniel Caceres');
  });

  it('should not render the case studies, they belong to the portfolio page', () => {
    const native = fixture.nativeElement as HTMLElement;

    expect(native.querySelector('app-case-study-component')).toBeNull();
  });

  it('should render one level-one heading with the professional role', () => {
    const native = fixture.nativeElement as HTMLElement;
    const heading = native.querySelector('h1.home__title');
    const text = heading?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

    expect(heading).not.toBeNull();
    expect(text).toContain('Diego Daniel Caceres');
    expect(text).toContain('Senior Frontend Engineer');
    expect(text).toContain('Angular Architecture');
    expect(text).toContain('B2B Product Modernization');
  });

  it('should describe the B2B modernization pitch in three paragraphs in the hero description', () => {
    const native = fixture.nativeElement as HTMLElement;
    const description = native.querySelector('.home__description')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

    expect(native.querySelectorAll('.home__description-paragraph')).toHaveLength(3);
    expect(description).toContain('Senior Frontend Engineer with 6+ years in Angular and TypeScript');
    expect(description).toContain('modernizing B2B products that are already in production');
    expect(description).toContain('slow releases, recurring bugs and technology that is no longer supported');
    expect(description).toContain('gets trapped in its own technology');
  });

  it('should link the primary and secondary CTAs to the localized case-study and contact sections', () => {
    const native = fixture.nativeElement as HTMLElement;
    const primaryCta = native.querySelector<HTMLAnchorElement>('.home__cta--primary');
    const secondaryCta = native.querySelector<HTMLAnchorElement>('.home__cta--secondary');

    expect(localeService.getCurrentLocale).toHaveBeenCalledOnce();
    expect(primaryCta?.getAttribute('href')).toBe('/en#case-study');
    expect(secondaryCta?.getAttribute('href')).toBe('/en#contact');
  });

  it('should render the profile image without signature or floating tech badges', () => {
    const native = fixture.nativeElement as HTMLElement;
    const profileImage = native.querySelector<HTMLImageElement>('.home__image');

    expect(profileImage?.getAttribute('alt')).toBe('Diego Daniel Caceres Photo');
    expect(native.querySelector('.home__signature')).toBeNull();
    expect(native.querySelectorAll('.home__tech-badge')).toHaveLength(0);
    expect(native.querySelector('.home__skills-section')).toBeNull();
  });

  it('should render the headline metrics with their value and label', () => {
    const native = fixture.nativeElement as HTMLElement;
    const items = Array.from(native.querySelectorAll('.home__metric'));

    expect(items.map((item) => item.querySelector('.home__metric-value')?.textContent?.trim())).toEqual(['~60 → ~5 min', '~50%', '~50%', '-60%']);
    expect(items.every((item) => (item.querySelector('.home__metric-label')?.textContent ?? '').trim().length > 0)).toBe(true);
  });

  it('should link the CI/CD, recurring bugs, file traffic cost and codebase metrics to their localized case pages', () => {
    const native = fixture.nativeElement as HTMLElement;
    const items = Array.from(native.querySelectorAll('.home__metric'));
    const hrefs = items.map((item) => item.querySelector<HTMLAnchorElement>('a.home__metric-link')?.getAttribute('href') ?? null);

    expect(hrefs).toEqual(['/en/case-studies/cicd-pipeline-automation', '/en/case-studies/recurring-bugs-reduction', '/en/case-studies/cloud-storage-migration', '/en/case-studies/legacy-codebase-modernization']);
  });

  it('should name each metric link with its figure, its label and the read-case action', () => {
    const native = fixture.nativeElement as HTMLElement;
    const links = Array.from(native.querySelectorAll<HTMLAnchorElement>('a.home__metric-link'));
    const names = links.map((link) => link.getAttribute('aria-label') ?? '');
    const arrows = Array.from(native.querySelectorAll('.home__metric-arrow'));

    expect(names).toHaveLength(4);
    expect(names[0]).toContain('~60 → ~5 min');
    expect(names[1]).toContain('recurring bugs');
    expect(names[2]).toContain('file traffic cost');
    expect(names[3]).toContain('-60%');
    expect(names.every((name) => name.includes('Read the case'))).toBe(true);
    expect(arrows).toHaveLength(4);
    expect(arrows.every((arrow) => arrow.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('should point the metric links to existing case studies', () => {
    const cases = TestBed.inject(CaseStudiesService);

    expect(cases.getBySlug('cicd-pipeline-automation')).toBeDefined();
    expect(cases.getBySlug('recurring-bugs-reduction')).toBeDefined();
    expect(cases.getBySlug('cloud-storage-migration')).toBeDefined();
    expect(cases.getBySlug('legacy-codebase-modernization')).toBeDefined();
  });

  it('should feature only the deployment time metric', () => {
    const native = fixture.nativeElement as HTMLElement;
    const items = Array.from(native.querySelectorAll('.home__metric'));

    expect(items.map((item) => item.classList.contains('home__metric--featured'))).toEqual([true, false, false, false]);
  });

  it('should draw the before and after bars only inside the featured metric', () => {
    const native = fixture.nativeElement as HTMLElement;
    const items = Array.from(native.querySelectorAll('.home__metric'));
    const comparisons = Array.from(native.querySelectorAll('.home__metric-compare'));

    expect(comparisons).toHaveLength(1);
    expect(items[0]?.contains(comparisons[0] ?? null)).toBe(true);
    expect(comparisons[0]?.querySelectorAll('.home__metric-compare-fill')).toHaveLength(2);
  });

  it('should size each bar from the comparison data, with the slower time as the full bar', () => {
    const native = fixture.nativeElement as HTMLElement;
    const fills = Array.from(native.querySelectorAll<HTMLElement>('.home__metric-compare-fill'));

    expect(fills.map((fill) => fill.style.getPropertyValue('--bar-share'))).toEqual(['100%', '8.33%']);
  });

  it('should label the bars with the measured times and keep them out of the accessibility tree', () => {
    const native = fixture.nativeElement as HTMLElement;
    const comparison = native.querySelector('.home__metric-compare');
    const text = comparison?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

    expect(comparison?.getAttribute('aria-hidden')).toBe('true');
    expect(text).toContain('60 min');
    expect(text).toContain('5 min');
  });

  describe('description paragraphs', () => {
    let originalDescription: string;

    beforeEach(() => {
      originalDescription = MESSAGES['HOME_DESCRIPTION'];
    });

    afterEach(() => {
      MESSAGES['HOME_DESCRIPTION'] = originalDescription;
    });

    it('should keep a single paragraph when the copy has no blank lines', () => {
      MESSAGES['HOME_DESCRIPTION'] = 'A single block of copy.';
      const singleParagraph = TestBed.createComponent(HomeComponent);
      singleParagraph.detectChanges();
      const native = singleParagraph.nativeElement as HTMLElement;

      expect(native.querySelectorAll('.home__description-paragraph')).toHaveLength(1);
    });

    it('should render one paragraph for each blank-line separated block of the copy', () => {
      MESSAGES['HOME_DESCRIPTION'] = 'First block.\n\nSecond block.\n\n  Third block.  ';
      const multiParagraph = TestBed.createComponent(HomeComponent);
      multiParagraph.detectChanges();
      const native = multiParagraph.nativeElement as HTMLElement;
      const paragraphs = Array.from(native.querySelectorAll('.home__description-paragraph'));

      expect(paragraphs.map((paragraph) => paragraph.textContent?.trim())).toEqual(['First block.', 'Second block.', 'Third block.']);
      expect(paragraphs.every((paragraph) => paragraph.tagName === 'P')).toBe(true);
    });
  });
});
