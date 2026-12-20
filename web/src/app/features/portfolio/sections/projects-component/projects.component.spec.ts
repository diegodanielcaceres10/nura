import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectItem, ProjectsComponent } from './projects.component';
import { Router } from '@angular/router';
import { ProjectsService } from '../../../../core/services/projects/projects.service';
import { LocaleService } from '../../../../core/services/locale/locale.service';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  beforeEach(async () => {
    vi.stubGlobal('$localize', (message: string | TemplateStringsArray) => (typeof message === 'string' ? message : (message[0] ?? '')));

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [{ provide: Router, useValue: { navigate: vi.fn() } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be defined', () => {
    expect(component).toBeDefined();
  });

  it('should render the projects section and title', () => {
    const native = fixture.nativeElement as HTMLElement;

    expect(native.querySelector('.projects')).not.toBeNull();
    expect(native.querySelector('app-title-component')).not.toBeNull();
  });

  it('should render a card in the grid for every repository project', () => {
    const native = fixture.nativeElement as HTMLElement;
    const cards = native.querySelectorAll('.projects__card');

    expect(cards.length).toBe(6);
  });

  it('should render the AI-assisted projects in section A, before the repositories section', () => {
    const native = fixture.nativeElement as HTMLElement;
    const aiSection = native.querySelector('.projects__subgroup--ai');
    const repositoriesSection = native.querySelector('.projects__subgroup--repos');

    expect(component['aiAssistedProjects'].map((project) => project.id)).toEqual(['luma']);
    expect(aiSection?.querySelectorAll('app-ai-project-card')).toHaveLength(1);
    expect(aiSection?.querySelector('.projects__ai-empty')).toBeNull();
    expect(aiSection && repositoriesSection && aiSection.compareDocumentPosition(repositoriesSection) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('should keep AI-assisted projects out of the repositories grid whatever the filter', () => {
    const filterValues = component['projectFilters'].map((filter) => filter.value);

    for (const value of filterValues) {
      component['setActiveFilter'](value);
      fixture.detectChanges();

      expect(component['filteredProjects']().filter((project) => project.isAiAssisted)).toEqual([]);
      expect(fixture.nativeElement.querySelector('.projects__subgroup--repos app-ai-project-card')).toBeNull();
    }
  });

  it('should render quick filter buttons', () => {
    const native = fixture.nativeElement as HTMLElement;
    const filters = Array.from(native.querySelectorAll<HTMLButtonElement>('.projects__filter')).map((filter) => filter.textContent?.trim());

    expect(filters).toEqual(['Todos', 'Angular', 'TypeScript', 'Express', 'Node.js', 'Capacitor', 'Ionic', 'MySQL', 'RxJS', 'SCSS', 'Vitest']);
  });

  it('should expose one filter for every distinct techStackMain entry', () => {
    const previewTechs = new Set(component['repositoryProjects'].flatMap((project) => project.techStackMain.map((tech) => tech.toLowerCase())));
    const filterValues = component['projectFilters'].filter((filter) => filter.value !== 'all').map((filter) => filter.value);

    expect(new Set(filterValues)).toEqual(previewTechs);
    expect(filterValues).toHaveLength(previewTechs.size);
  });

  it('should not create filters from techStackExtended entries', () => {
    const labels = component['projectFilters'].map((filter) => filter.label);

    expect(labels).not.toContain('Angular 21');
    expect(labels).not.toContain('Ionic 8');
  });

  it('should filter project cards by selected technology', () => {
    component['setActiveFilter']('capacitor');
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.projects__card');

    expect(component['filteredProjects']().map((project) => project.id)).toEqual(['ionic-plugin-lab']);
    expect(cards.length).toBe(1);
  });

  it('should match a general filter against versioned technologies in techStackExtended', () => {
    component['setActiveFilter']('angular');

    const projectIds = component['filteredProjects']().map((project) => project.id);

    expect(projectIds).toEqual(['ionic-plugin-lab', 'riu-frontend-diego-daniel-caceres', 'nura', 'oilgroup', 'angularjsonform', 'octoautodrive']);
  });

  it('should match technologies declared only in the full technology stack', () => {
    component['setActiveFilter']('docker');
    fixture.detectChanges();

    const projectIds = component['filteredProjects']().map((project) => project.id);

    expect(projectIds).toContain('ionic-plugin-lab');
  });

  it('should mark the active quick filter as pressed', () => {
    component['setActiveFilter']('ionic');
    fixture.detectChanges();

    const activeFilter = fixture.nativeElement.querySelector('.projects__filter--active') as HTMLButtonElement;

    expect(activeFilter?.textContent?.trim()).toBe('Ionic');
    expect(activeFilter?.getAttribute('aria-pressed')).toBe('true');
  });

  it('should have the expected repository projects, without the AI-assisted ones', () => {
    const projects = component['repositoryProjects'];

    expect(projects.map((project) => project.id)).toEqual(['ionic-plugin-lab', 'riu-frontend-diego-daniel-caceres', 'nura', 'oilgroup', 'angularjsonform', 'octoautodrive']);
  });

  it('should open project via button click in template', () => {
    const spy = vi.spyOn(component as unknown as { navigateToProject: (p: ProjectItem) => void }, 'navigateToProject');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.projects__action:not([href])') as HTMLButtonElement;

    button?.click();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should handle keydown.enter on button', () => {
    const spy = vi.spyOn(component as unknown as { navigateToProject: (p: ProjectItem) => void }, 'navigateToProject');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.projects__action:not([href])') as HTMLButtonElement;

    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    button?.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should handle keydown.space on button', () => {
    const spy = vi.spyOn(component as unknown as { navigateToProject: (p: ProjectItem) => void }, 'navigateToProject');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.projects__action:not([href])') as HTMLButtonElement;

    const event = new KeyboardEvent('keydown', { key: ' ' });
    button?.dispatchEvent(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should render external project links with safe new-tab attributes', () => {
    fixture.detectChanges();
    const native = fixture.nativeElement as HTMLElement;
    const links = Array.from(native.querySelectorAll<HTMLAnchorElement>('.projects__action[href]'));
    const androidLinks = Array.from(native.querySelectorAll<HTMLAnchorElement>('.projects__action-android'));

    expect(links.length).toBeGreaterThan(0);
    expect(links.every((link) => link.target === '_blank' && link.rel === 'noopener noreferrer')).toBe(true);
    expect(links.some((link) => link.href.includes('github.com'))).toBe(true);
    expect(androidLinks.length).toBeGreaterThan(0);
    expect(androidLinks.every((link) => link.href.endsWith('.apk'))).toBe(true);
    expect(androidLinks.some((link) => link.href.includes('app-release.apk'))).toBe(true);
  });

  it('should apply the filter when a filter button is clicked', () => {
    const buttons = fixture.nativeElement.querySelectorAll('.projects__filter') as NodeListOf<HTMLButtonElement>;
    const capacitorButton = Array.from(buttons).find((b) => b.textContent?.trim() === 'Capacitor') as HTMLButtonElement;

    capacitorButton.click();
    fixture.detectChanges();

    expect(component['activeFilter']()).toBe('capacitor');
    expect(fixture.nativeElement.querySelectorAll('.projects__card').length).toBe(1);
  });

  describe('with controlled projects', () => {
    const baseProject: ProjectItem = {
      id: 'base',
      title: 'Base',
      type: 'Web',
      shortDescription: 'Short desc',
      techStackMain: [],
      status: 'COMPLETED',
      year: 2026,
      fullDescription: 'Full desc',
      keyFeatures: ['Feature 1'],
    };
    const withCover: ProjectItem = { ...baseProject, id: 'with-cover', title: 'With Cover', techStackMain: ['Ionic'] };
    const withoutCover: ProjectItem = { ...baseProject, id: 'without-cover', title: 'Without Cover', techStackMain: ['Angular'] };
    let navigate: ReturnType<typeof vi.fn>;
    let getCurrentLocale: ReturnType<typeof vi.fn>;

    const clickFilter = (label: string): void => {
      const buttons = Array.from(fixture.nativeElement.querySelectorAll('.projects__filter') as NodeListOf<HTMLButtonElement>);
      buttons.find((b) => b.textContent?.trim() === label)?.click();
      fixture.detectChanges();
    };

    beforeEach(async () => {
      await TestBed.resetTestingModule();
      navigate = vi.fn();
      getCurrentLocale = vi.fn(() => 'pt');
      await TestBed.configureTestingModule({
        imports: [ProjectsComponent],
        providers: [
          { provide: Router, useValue: { navigate } },
          { provide: ProjectsService, useValue: { getAll: () => [withCover, withoutCover] } },
          { provide: LocaleService, useValue: { getCurrentLocale } },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(ProjectsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should show the empty state in section A when no project is AI-assisted', () => {
      const native = fixture.nativeElement as HTMLElement;

      expect(native.querySelectorAll('app-ai-project-card')).toHaveLength(0);
      expect(native.querySelector('.projects__subgroup--ai .projects__ai-empty')).not.toBeNull();
    });

    it('should list an AI-assisted project in section A only and leave its technologies out of the filters', async () => {
      const aiProject: ProjectItem = { ...baseProject, id: 'ai-project', title: 'AI Project', isAiAssisted: true, techStackMain: ['Flutter'] };
      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [ProjectsComponent],
        providers: [
          { provide: Router, useValue: { navigate } },
          { provide: ProjectsService, useValue: { getAll: () => [withCover, aiProject] } },
          { provide: LocaleService, useValue: { getCurrentLocale } },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(ProjectsComponent);
      fixture.detectChanges();
      const native = fixture.nativeElement as HTMLElement;
      const repositoryTitles = Array.from(native.querySelectorAll('.projects__subgroup--repos .project-card__title')).map((title) => title.textContent?.trim());
      const labels = Array.from(native.querySelectorAll('.projects__filter')).map((filter) => filter.textContent?.trim());

      expect(native.querySelectorAll('.projects__subgroup--ai app-ai-project-card')).toHaveLength(1);
      expect(native.querySelector('.projects__ai-empty')).toBeNull();
      expect(repositoryTitles).toEqual(['With Cover']);
      expect(labels).toEqual(['Todos', 'Ionic']);
    });

    it('should not show the empty state while there are projects to display', () => {
      expect(fixture.nativeElement.querySelector('.projects__empty')).toBeNull();
    });

    it('should order filters by repetition, then alphabetically, counting each project once', async () => {
      const projects: ProjectItem[] = [
        { ...baseProject, id: 'a', techStackMain: ['Vue', 'Vue', 'Angular'] },
        { ...baseProject, id: 'b', techStackMain: ['react', 'Angular'] },
        { ...baseProject, id: 'c', techStackMain: ['Angular', 'Vue', 'Zod'] },
      ];
      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [ProjectsComponent],
        providers: [
          { provide: Router, useValue: { navigate } },
          { provide: ProjectsService, useValue: { getAll: () => projects } },
          { provide: LocaleService, useValue: { getCurrentLocale } },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(ProjectsComponent);
      fixture.detectChanges();

      const labels = Array.from(fixture.nativeElement.querySelectorAll('.projects__filter') as NodeListOf<HTMLButtonElement>).map((b) => b.textContent?.trim());

      expect(labels).toEqual(['Todos', 'Angular', 'Vue', 'react', 'Zod']);
    });

    it('should show only the projects that use the clicked technology', () => {
      clickFilter('Ionic');

      const titles = Array.from(fixture.nativeElement.querySelectorAll('.project-card__title') as NodeListOf<HTMLElement>).map((t) => t.textContent?.trim());

      expect(titles).toEqual(['With Cover']);
    });

    it('should show the empty state when no project matches the selected filter', () => {
      component['setActiveFilter']('docker');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelectorAll('.projects__card').length).toBe(0);
      expect(fixture.nativeElement.querySelector('.projects__empty')).not.toBeNull();
    });

    it('should navigate to the work page of the project whose button was clicked', () => {
      const buttons = fixture.nativeElement.querySelectorAll('.projects__action:not([href])') as NodeListOf<HTMLButtonElement>;

      buttons[1].click();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(getCurrentLocale).toHaveBeenCalledOnce();
      expect(navigate).toHaveBeenCalledWith(['/', 'pt', 'work', 'without-cover']);
    });
  });

});
