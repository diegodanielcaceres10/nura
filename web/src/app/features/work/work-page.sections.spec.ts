import { ComponentFixture } from '@angular/core/testing';
import { WorkPage } from './work-page';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPage, fullProject, mockProject, stubWorkPageLocalization, themedProject } from './work-page.spec-helpers';
import { ProjectItem } from '../../core/models/project.model';

describe('WorkPage optional sections', () => {
  let component: WorkPage;
  let fixture: ComponentFixture<WorkPage>;

  beforeEach(stubWorkPageLocalization);

  beforeEach(async () => {
    fixture = await createPage('ionic-plugin-lab', [mockProject]);
    component = fixture.componentInstance;
  });

  describe('banner', () => {
    const bannerOf = (el: HTMLElement): HTMLImageElement | null => el.querySelector('.work__banner img');

    it('should render the banner with the project title as alt when the project has one', async () => {
      const withBanner: ProjectItem = { ...mockProject, id: 'with-banner', title: 'Banner Project', bannerImage: 'assets/projects/with-banner/banner.webp' };

      const page = await createPage('with-banner', [withBanner]);
      const img = bannerOf(page.nativeElement);

      expect(img?.getAttribute('src')).toBe('assets/projects/with-banner/banner.webp');
      expect(img?.getAttribute('alt')).toBe('Banner Project');
    });

    it('should declare the intrinsic size of the banner to avoid layout shift', async () => {
      const withBanner: ProjectItem = { ...mockProject, id: 'with-banner', bannerImage: 'assets/projects/with-banner/banner.webp' };

      const page = await createPage('with-banner', [withBanner]);
      const img = bannerOf(page.nativeElement);

      expect([img?.getAttribute('width'), img?.getAttribute('height')]).toEqual(['2400', '800']);
    });

    it('should not render a banner when the project has none', async () => {
      const page = await createPage('full-project', [fullProject]);

      expect(page.nativeElement.querySelector('.work__banner')).toBeNull();
    });

    it('should place the banner at the top of the main column, before the sections', async () => {
      const withBanner: ProjectItem = { ...mockProject, id: 'with-banner', bannerImage: 'assets/projects/with-banner/banner.webp' };

      const page = await createPage('with-banner', [withBanner]);
      const main = (page.nativeElement as HTMLElement).querySelector('.work__column--main') as HTMLElement;

      expect(Array.from(main.children).map((child) => child.className.split(' ')[0])).toEqual(['work__banner', 'work__sections']);
    });
  });

  describe('AI details', () => {
    const aiProject: ProjectItem = {
      ...mockProject,
      id: 'ai-project',
      isAiAssisted: true,
      aiDetail: {
        tools: ['Tool A', 'Tool B'],
        workflow: ['AI_WORKFLOW_1', 'AI_WORKFLOW_2'],
        productFeatures: ['AI_PRODUCT_1'],
        quality: ['AI_QUALITY_1', 'AI_QUALITY_2', 'AI_QUALITY_3'],
      },
    };
    const sectionOf = (el: HTMLElement, name: string): HTMLElement | null => el.querySelector(`[data-ai-section="${name}"]`);

    it('should render the AI-assisted badge when the project is AI-assisted', async () => {
      const page = await createPage('ai-project', [aiProject]);

      expect(page.nativeElement.querySelector('.work__ai-badge')).not.toBeNull();
    });

    it('should render the tools and the list of every AI section', async () => {
      const page = await createPage('ai-project', [aiProject]);
      const el: HTMLElement = page.nativeElement;

      expect(Array.from(sectionOf(el, 'workflow')?.querySelectorAll('.work__techs small') ?? []).map((tool) => tool.textContent?.trim())).toEqual(['Tool A', 'Tool B']);
      expect(sectionOf(el, 'workflow')?.querySelectorAll('li').length).toBe(2);
      expect(sectionOf(el, 'product')?.querySelectorAll('li').length).toBe(1);
      expect(sectionOf(el, 'quality')?.querySelectorAll('li').length).toBe(3);
    });

    it('should skip the sections that have no content', async () => {
      const partial: ProjectItem = { ...aiProject, aiDetail: { productFeatures: ['AI_PRODUCT_1'], quality: [] } };

      const page = await createPage('ai-project', [partial]);
      const el: HTMLElement = page.nativeElement;

      expect(sectionOf(el, 'workflow')).toBeNull();
      expect(sectionOf(el, 'quality')).toBeNull();
      expect(sectionOf(el, 'product')).not.toBeNull();
    });

    it('should not render the badge or any AI section for a regular project', async () => {
      const page = await createPage('full-project', [fullProject]);
      const el: HTMLElement = page.nativeElement;

      expect(el.querySelector('.work__ai-badge')).toBeNull();
      expect(el.querySelector('[data-ai-section]')).toBeNull();
    });
  });

  describe('columns', () => {
    const columns = (el: HTMLElement): { side: string[]; main: string[] } => {
      const names = (selector: string): string[] => Array.from(el.querySelector(selector)?.children ?? []).map((child) => child.className.split(' ')[0] ?? '');
      return { side: names('.work__column--side'), main: names('.work__column--main') };
    };

    it('should keep the card and the gallery in the side column and the sections in the main column', async () => {
      const page = await createPage('full-project', [fullProject]);

      expect(columns(page.nativeElement)).toEqual({ side: ['work__aside', 'work__gallery-card'], main: ['work__sections'] });
    });

    it('should not render the gallery card when the project has no gallery', async () => {
      const page = await createPage('full-project', [{ ...fullProject, galleryPortrait: [], galleryLandscape: [] }]);

      expect(columns(page.nativeElement).side).toEqual(['work__aside']);
    });

    it('should not nest the gallery inside the sections column', async () => {
      const page = await createPage('full-project', [fullProject]);

      expect((page.nativeElement as HTMLElement).querySelector('.work__sections .work__gallery-panel')).toBeNull();
    });
  });

  it('should not render AI card metrics on the work page', async () => {
    const withMetrics: ProjectItem = { ...mockProject, id: 'with-metrics', aiMetrics: [{ value: '3', labelKey: 'METRIC_USERS', icon: 'fa-solid fa-users' }] };

    const page = await createPage('with-metrics', [withMetrics]);

    expect(page.nativeElement.querySelector('[data-section="metrics"], .work__metrics')).toBeNull();
  });

  describe('cardTheme handling', () => {
    it('should not apply themed class and cover when project has no cardTheme', () => {
      const aside = fixture.nativeElement.querySelector('.work__aside') as HTMLElement;
      const cover = fixture.nativeElement.querySelector('.work__cover');

      expect(aside.classList.contains('work__aside--themed')).toBe(false);
      expect(cover).toBeNull();
    });

    it('should apply themed class, cover image, and CSS custom properties when project has cardTheme', async () => {
      const page = await createPage('themed-project', [themedProject]);
      const aside = page.nativeElement.querySelector('.work__aside') as HTMLElement;
      const cover = page.nativeElement.querySelector('.work__cover img') as HTMLImageElement;
      const container = page.nativeElement.querySelector('.work__container') as HTMLElement;

      expect(aside.classList.contains('work__aside--themed')).toBe(true);
      expect(cover).not.toBeNull();
      expect(cover.getAttribute('src')).toBe('/img/cover.png');
      expect(container.style.getPropertyValue('--card-accent')).toBe('#34d399');
      expect(aside.style.getPropertyValue('--card-accent')).toBe('#34d399');
    });

    it('should return empty object when project is null', () => {
      expect(component['cardThemeVars'](null)).toEqual({});
    });
  });
});
