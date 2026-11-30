import { ComponentFixture } from '@angular/core/testing';
import { WorkPage } from './work-page';
import { beforeEach, describe, expect, it } from 'vitest';
import { bothGalleriesProject, createPage, fullProject, mockProject, stubWorkPageLocalization } from './work-page.spec-helpers';
import { ProjectItem } from '../../core/models/project.model';

describe('WorkPage gallery tabs', () => {
  const portraitSources = ['/img/portrait-1.png', '/img/portrait-2.png'];
  const landscapeSources = ['/img/landscape-1.png', '/img/landscape-2.png', '/img/landscape-3.png'];

  const photoSources = (root: ParentNode): (string | null)[] => Array.from(root.querySelectorAll('.work__photo img')).map((img) => img.getAttribute('src'));
  const tabsOf = (el: HTMLElement): HTMLButtonElement[] => Array.from(el.querySelectorAll('[role="tab"]'));
  const panelOf = (el: HTMLElement): HTMLElement => el.querySelector('.work__gallery-panel') as HTMLElement;
  const tabById = (el: HTMLElement, name: 'portrait' | 'landscape'): HTMLButtonElement => el.querySelector(`#work-gallery-tab-${name}`) as HTMLButtonElement;

  const pressKey = (fixture: ComponentFixture<WorkPage>, target: HTMLElement, key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(stubWorkPageLocalization);

  it('should render both tabs with the portrait one selected and only its photos', async () => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;
    const [portraitTab, landscapeTab] = tabsOf(el);

    expect(el.querySelectorAll('[role="tablist"]').length).toBe(1);
    expect(tabsOf(el).length).toBe(2);
    expect(portraitTab.getAttribute('aria-selected')).toBe('true');
    expect(portraitTab.getAttribute('tabindex')).toBe('0');
    expect(landscapeTab.getAttribute('aria-selected')).toBe('false');
    expect(landscapeTab.getAttribute('tabindex')).toBe('-1');
    expect(photoSources(panelOf(el))).toEqual(portraitSources);
    expect(el.querySelector('.work__gallery--landscape')).toBeNull();
  });

  it('should link every tab to the tabpanel and label the panel with the selected tab', async () => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;
    const panel = panelOf(el);

    expect(panel.getAttribute('role')).toBe('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe(tabById(el, 'portrait').id);
    tabsOf(el).forEach((tab) => expect(tab.getAttribute('aria-controls')).toBe(panel.id));
  });

  it('should show the landscape photos, with their real size, when the landscape tab is clicked', async () => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;

    tabById(el, 'landscape').click();
    fixture.detectChanges();

    expect(tabById(el, 'landscape').getAttribute('aria-selected')).toBe('true');
    expect(tabById(el, 'landscape').getAttribute('tabindex')).toBe('0');
    expect(tabById(el, 'portrait').getAttribute('aria-selected')).toBe('false');
    expect(tabById(el, 'portrait').getAttribute('tabindex')).toBe('-1');
    expect(panelOf(el).getAttribute('aria-labelledby')).toBe(tabById(el, 'landscape').id);
    expect(photoSources(panelOf(el))).toEqual(landscapeSources);
    expect(el.querySelectorAll('.work__gallery').length).toBe(1);

    const images = Array.from(el.querySelectorAll('.work__gallery--landscape img')) as HTMLImageElement[];
    expect(images.length).toBe(landscapeSources.length);
    images.forEach((img) => {
      expect(img.getAttribute('width')).toBe('1280');
      expect(img.getAttribute('height')).toBe('740');
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('alt')).toBe('Both Galleries');
    });
  });

  it('should go back to the portrait photos when the portrait tab is clicked again', async () => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;

    tabById(el, 'landscape').click();
    fixture.detectChanges();
    tabById(el, 'portrait').click();
    fixture.detectChanges();

    expect(tabById(el, 'portrait').getAttribute('aria-selected')).toBe('true');
    expect(photoSources(panelOf(el))).toEqual(portraitSources);
    expect(el.querySelector('.work__gallery--landscape')).toBeNull();
  });

  it.each([
    ['portrait', 'ArrowRight', 'landscape'],
    ['portrait', 'ArrowLeft', 'landscape'],
    ['portrait', 'End', 'landscape'],
    ['portrait', 'Home', 'portrait'],
    ['landscape', 'ArrowRight', 'portrait'],
    ['landscape', 'ArrowLeft', 'portrait'],
    ['landscape', 'Home', 'portrait'],
    ['landscape', 'End', 'landscape'],
  ] as const)('from the %s tab, %s should select and focus the %s tab', async (from, key, expected) => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;
    if (from === 'landscape') {
      tabById(el, 'landscape').click();
      fixture.detectChanges();
    }

    const event = pressKey(fixture, tabById(el, from), key);

    expect(event.defaultPrevented).toBe(true);
    expect(tabById(el, expected).getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement?.id).toBe(`work-gallery-tab-${expected}`);
    expect(photoSources(panelOf(el))).toEqual(expected === 'portrait' ? portraitSources : landscapeSources);
  });

  it('should ignore keys that do not move the selection', async () => {
    const fixture = await createPage('both-galleries', [bothGalleriesProject]);
    const el: HTMLElement = fixture.nativeElement;

    const event = pressKey(fixture, tabById(el, 'portrait'), 'a');

    expect(event.defaultPrevented).toBe(false);
    expect(tabById(el, 'portrait').getAttribute('aria-selected')).toBe('true');
    expect(photoSources(panelOf(el))).toEqual(portraitSources);
  });

  it('should not render tabs when the project only has the portrait gallery', async () => {
    const fixture = await createPage('full-project', [fullProject]);
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[role="tablist"]')).toBeNull();
    expect(tabsOf(el).length).toBe(0);
    expect(panelOf(el).getAttribute('role')).toBeNull();
    expect(panelOf(el).getAttribute('aria-labelledby')).toBeNull();
    expect(photoSources(panelOf(el))).toEqual(['/img/1.png', '/img/2.png', '/img/3.png']);
  });

  it('should render only the landscape grid, without tabs, when there is no portrait gallery', async () => {
    const landscapeOnly: ProjectItem = { ...mockProject, id: 'landscape-only', galleryPortrait: [], galleryLandscape: ['/img/landscape-1.png'] };

    const fixture = await createPage('landscape-only', [landscapeOnly]);
    const el: HTMLElement = fixture.nativeElement;

    expect(tabsOf(el).length).toBe(0);
    expect(el.querySelectorAll('.work__gallery').length).toBe(1);
    expect(el.querySelector('.work__gallery')?.classList.contains('work__gallery--landscape')).toBe(true);
    expect(photoSources(panelOf(el))).toEqual(['/img/landscape-1.png']);
  });
});
