import { ComponentFixture } from '@angular/core/testing';
import { WorkPage } from './work-page';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectItem } from '../../core/models/project.model';
import { createPage, fullProject, mockProject, stubWorkPageLocalization } from './work-page.spec-helpers';

describe('WorkPage', () => {
  let component: WorkPage;
  let fixture: ComponentFixture<WorkPage>;

  beforeEach(async () => {
    stubWorkPageLocalization();
    fixture = await createPage('ionic-plugin-lab', [mockProject]);
    component = fixture.componentInstance;
  });

  it('exposes the main landmark as the skip-link target', () => {
    const main = fixture.nativeElement.querySelector('main');

    expect(main?.id).toBe('main-content');
    expect(main?.getAttribute('tabindex')).toBe('-1');
  });

  it('should render the routed project title in its detail card', () => {
    const title = fixture.nativeElement.querySelector('.project-card__title');

    expect(title?.textContent?.trim()).toBe('Ionic Plugin Lab');
  });

  it('should load project by id from route', () => {
    expect(component['project']()).toBeTruthy();
    expect(component['project']()?.id).toBe('ionic-plugin-lab');
  });

  it('should not show not-found state when project exists', () => {
    expect(component['notFound']()).toBe(false);
    expect(fixture.nativeElement.querySelector('.work__not-found')).toBeNull();
  });

  it('should show not-found state when project does not exist', async () => {
    const page = await createPage('nonexistent-id', [mockProject]);

    expect(page.componentInstance['notFound']()).toBe(true);
    expect(page.nativeElement.querySelector('.work__not-found')).not.toBeNull();
    expect(page.nativeElement.querySelector('.work__content')).toBeNull();
  });

  it('should show not-found state when the route has no id', async () => {
    const page = await createPage(null, [mockProject]);

    expect(page.componentInstance['project']()).toBeNull();
    expect(page.componentInstance['notFound']()).toBe(true);
    expect(page.nativeElement.querySelector('.work__not-found')).not.toBeNull();
    expect(page.nativeElement.querySelector('.work__content')).toBeNull();
  });

  it('should navigate back when goBack is called', () => {
    const navigateSpy = vi.spyOn(component['router'], 'navigate').mockResolvedValue(true);

    component['goBack']();

    expect(navigateSpy).toHaveBeenCalledWith(expect.any(Array), { fragment: 'projects' });
  });

  it('should navigate back when the back button is clicked', () => {
    const navigateSpy = vi.spyOn(component['router'], 'navigate').mockResolvedValue(true);
    const button = fixture.nativeElement.querySelector('.work__back') as HTMLButtonElement;

    button.click();

    expect(navigateSpy).toHaveBeenCalledWith(expect.any(Array), { fragment: 'projects' });
  });

  describe('project without optional data', () => {
    it('should render only the key features section', () => {
      const el: HTMLElement = fixture.nativeElement;

      expect(el.querySelectorAll('.work__features li').length).toBe(1);
      expect(el.querySelectorAll('.work__action').length).toBe(0);
      expect(el.querySelector('.work__stacks')).toBeNull();
      expect(el.querySelector('.work__challenges')).toBeNull();
      expect(el.querySelector('.work__gallery')).toBeNull();
    });

    it('should not render the actions container when the project has no links', () => {
      expect(fixture.nativeElement.querySelector('.work__actions')).toBeNull();
    });

    it('should not render the logo when the project has none', () => {
      expect(fixture.nativeElement.querySelector('.work__logo')).toBeNull();
    });

    it('should render only the repo action when the project has just a repo link', async () => {
      const repoOnly: ProjectItem = { ...mockProject, id: 'repo-only', links: { repo: 'https://github.com/acme/repo-only' } };

      const page = await createPage('repo-only', [repoOnly]);
      const actions = page.nativeElement.querySelectorAll('.work__action') as NodeListOf<HTMLAnchorElement>;

      expect(actions.length).toBe(1);
      expect(actions[0].getAttribute('href')).toBe('https://github.com/acme/repo-only');
    });

    it.each([
      ['demo', 'https://demo.acme.pages.dev'],
      ['landing', 'https://acme.github.io'],
      ['npm', 'https://www.npmjs.com/package/acme'],
      ['androidAPK', 'https://github.com/acme/full-project/releases/download/v1/acme.apk'],
    ] as const)('should render the %s action only when that link is present', async (key, url) => {
      const project: ProjectItem = {
        ...mockProject,
        id: 'one-extra-link',
        links: { repo: 'https://github.com/acme/repo', [key]: url },
      };

      const page = await createPage('one-extra-link', [project]);
      const hrefs = Array.from(page.nativeElement.querySelectorAll('.work__action') as NodeListOf<HTMLAnchorElement>).map((anchor) => anchor.getAttribute('href'));

      expect(hrefs).toEqual(['https://github.com/acme/repo', url]);
    });

    it('should not render empty optional sections', async () => {
      const emptyLists: ProjectItem = { ...mockProject, id: 'empty-lists', techStackFull: [], challenges: [], galleryPortrait: [] };

      const page = await createPage('empty-lists', [emptyLists]);
      const el: HTMLElement = page.nativeElement;

      expect(el.querySelector('.work__stacks')).toBeNull();
      expect(el.querySelector('.work__challenges')).toBeNull();
      expect(el.querySelector('.work__gallery')).toBeNull();
    });
  });

  describe('project with all optional data', () => {
    let el: HTMLElement;

    beforeEach(async () => {
      const page = await createPage('full-project', [fullProject]);
      el = page.nativeElement;
    });

    it('should render every external link with its href', () => {
      const actions = Array.from(el.querySelectorAll('.work__action')) as HTMLAnchorElement[];

      expect(actions.map((anchor) => anchor.getAttribute('href'))).toEqual([
        'https://github.com/acme/full-project',
        'https://demo.acme.pages.dev',
        'https://acme.github.io',
        'https://www.npmjs.com/package/full-project',
        'https://github.com/acme/full-project/releases/download/v1/full-project.apk',
      ]);
      actions.forEach((anchor) => {
        expect(anchor.getAttribute('target')).toBe('_blank');
        expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
      });
    });

    it('should render the actions container when the project has links', () => {
      expect(el.querySelectorAll('.work__actions').length).toBe(1);
    });

    it('should mark only the Android APK link with the android modifier', () => {
      const android = el.querySelectorAll('.work__action--android');

      expect(android.length).toBe(1);
      expect(android[0].getAttribute('href')).toBe('https://github.com/acme/full-project/releases/download/v1/full-project.apk');
    });

    it('should render tech stack groups with their categories and items', () => {
      const categories = Array.from(el.querySelectorAll('.work__stack-category')).map((category) => category.textContent?.trim());
      const items = Array.from(el.querySelectorAll('.work__techs small')).map((item) => item.textContent?.trim());

      expect(categories).toEqual(['Frontend', 'Tooling']);
      expect(items).toEqual(['Angular', 'TypeScript', 'Vitest']);
    });

    it('should render every key feature and challenge', () => {
      expect(el.querySelectorAll('.work__features li').length).toBe(2);
      expect(el.querySelectorAll('.work__challenges p').length).toBe(2);
    });

    it('should render the logo above the project card with the project title as alt', () => {
      const logo = el.querySelector('.work__aside > .work__logo img') as HTMLImageElement;
      const card = el.querySelector('.work__aside > app-project-card-component') as HTMLElement;

      expect(logo.getAttribute('src')).toBe('assets/projects/full-project/logo.png');
      expect(logo.getAttribute('alt')).toBe('Full Project');
      expect(logo.parentElement!.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('should render gallery images with src and the project title as alt', () => {
      const images = Array.from(el.querySelectorAll('.work__photo img')) as HTMLImageElement[];

      expect(images.map((image) => image.getAttribute('src'))).toEqual(['/img/1.png', '/img/2.png', '/img/3.png']);
      images.forEach((image) => expect(image.getAttribute('alt')).toBe('Full Project'));
    });
  });
});
