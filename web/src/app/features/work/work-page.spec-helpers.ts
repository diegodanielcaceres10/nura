import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { WorkPage } from './work-page';
import { ProjectsService } from '../../core/services/projects/projects.service';
import { ProjectItem } from '../../core/models/project.model';
import { vi } from 'vitest';

export const mockProject: ProjectItem = {
  id: 'ionic-plugin-lab',
  title: 'Ionic Plugin Lab',
  type: 'Mobile',
  shortDescription: 'Short desc',
  techStackMain: ['Ionic', 'Angular'],
  status: 'IN_PROGRESS',
  year: 2026,
  fullDescription: 'Full desc',
  keyFeatures: ['Feature 1'],
};

export const fullProject: ProjectItem = {
  ...mockProject,
  id: 'full-project',
  title: 'Full Project',
  keyFeatures: ['Feature 1', 'Feature 2'],
  links: {
    repo: 'https://github.com/acme/full-project',
    demo: 'https://demo.acme.pages.dev',
    landing: 'https://acme.github.io',
    npm: 'https://www.npmjs.com/package/full-project',
    androidAPK: 'https://github.com/acme/full-project/releases/download/v1/full-project.apk',
  },
  techStackFull: [
    { category: 'Frontend', items: ['Angular', 'TypeScript'] },
    { category: 'Tooling', items: ['Vitest'] },
  ],
  challenges: ['Challenge 1', 'Challenge 2'],
  galleryPortrait: ['/img/1.png', '/img/2.png', '/img/3.png'],
  logo: 'assets/projects/full-project/logo.png',
};

export const themedProject: ProjectItem = {
  ...mockProject,
  id: 'themed-project',
  title: 'Themed Project',
  cardTheme: {
    accent: '#34d399',
    gradient: { from: '#10302a', to: '#0b141f', angle: 145 },
    cover: { src: '/img/cover.png', position: 'center', overlay: 0.2 },
  },
};

export const bothGalleriesProject: ProjectItem = {
  ...mockProject,
  id: 'both-galleries',
  title: 'Both Galleries',
  galleryPortrait: ['/img/portrait-1.png', '/img/portrait-2.png'],
  galleryLandscape: ['/img/landscape-1.png', '/img/landscape-2.png', '/img/landscape-3.png'],
};

export const stubWorkPageLocalization = (): void => {
  vi.stubGlobal('$localize', (message: string | TemplateStringsArray) => {
    return typeof message === 'string' ? message : (message[0] ?? '');
  });
};

export const createPage = async (routeId: string | null, projects: ProjectItem[]): Promise<ComponentFixture<WorkPage>> => {
  await TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [WorkPage, RouterTestingModule],
    providers: [
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: { get: () => routeId } } },
      },
      {
        provide: ProjectsService,
        useValue: {
          getAll: () => projects,
          getById: (id: string) => projects.find((project) => project.id === id),
        },
      },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(WorkPage);
  fixture.detectChanges();
  return fixture;
};
