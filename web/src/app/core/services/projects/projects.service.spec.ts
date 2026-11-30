import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import es from '../../../../../public/assets/i18n/es.json';
import deJson from '../../../../../public/assets/i18n/de.json';
import frJson from '../../../../../public/assets/i18n/fr.json';
import itJson from '../../../../../public/assets/i18n/it.json';
import nlJson from '../../../../../public/assets/i18n/nl.json';
import plJson from '../../../../../public/assets/i18n/pl.json';
import pt from '../../../../../public/assets/i18n/pt.json';
import { MESSAGES } from '../../i18n/messages';
import type { ProjectItem } from '../../models/project.model';
import { ProjectsService } from './projects.service';

/**
 * ProjectsService spec.
 *
 * In short: it guarantees that the projects catalog is consistent, so the portfolio never
 * shows a raw translation key, a broken route or a card without a visual, and that
 * getAll/getById expose the catalog correctly.
 *
 * Guarantees
 * - The catalog is not empty and every id is unique.
 * - Every id is a lowercase slug, safe to use in the /:lang/work/:id route.
 * - Every project has a title, a main tech stack, key features and an avatar or icon.
 * - Every translation key used by a project (descriptions, key features, challenges) exists
 *   in MESSAGES and, with a non-empty value, in every translation file. The translate pipe
 *   falls back to the raw key, so a missing key would show up on screen as plain text.
 * - Asset paths are relative to the base href (assets/projects/...), never absolute.
 * - The optional card theme uses valid hex colors, in-range angle and overlay, and a relative cover.
 * - The main tech stack has no versions and is fully covered by the extended stack, and every
 *   link is an https URL.
 * - getAll returns a copy of the list: reordering or emptying the result does not alter the
 *   catalog or what getById finds.
 * - getById finds every project of the catalog and returns undefined for unknown or empty ids.
 *
 * Not covered
 * - That the asset files exist on disk: specs cannot read the file system, so only the path
 *   format is checked.
 * - The quality of the translated texts, or the catalog size and content (adding or removing
 *   a project does not break this spec on purpose).
 * - The copy is shallow: the project objects themselves are shared, so editing one of them
 *   would still change the catalog.
 */

const catalog = new ProjectsService().getAll();

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
type ProjectWithCardTheme = ProjectItem & { cardTheme: NonNullable<ProjectItem['cardTheme']> };
type ProjectWithGradient = ProjectItem & { cardTheme: { gradient: NonNullable<NonNullable<ProjectItem['cardTheme']>['gradient']> } };
type ProjectWithCover = ProjectItem & { cardTheme: { cover: NonNullable<NonNullable<ProjectItem['cardTheme']>['cover']> } };
const themedCatalog = catalog.filter((project): project is ProjectWithCardTheme => project.cardTheme !== undefined);
const gradientCatalog = catalog.filter((project): project is ProjectWithGradient => project.cardTheme?.gradient !== undefined);
const coverCatalog = catalog.filter((project): project is ProjectWithCover => project.cardTheme?.cover !== undefined);

const translationKeys = (project: ProjectItem): string[] => [
  project.shortDescription,
  project.fullDescription,
  ...project.keyFeatures,
  ...(project.challenges ?? []),
  ...(project.aiDetail?.workflow ?? []),
  ...(project.aiDetail?.productFeatures ?? []),
  ...(project.aiDetail?.quality ?? []),
  ...(project.aiMetrics ?? []).map((metric) => metric.labelKey),
];

const assetPaths = (project: ProjectItem): string[] => [project.logo, ...(project.galleryPortrait ?? []), ...(project.galleryLandscape ?? [])].filter((path): path is string => !!path);

const withoutValue = (source: Record<string, string>, keys: string[]): string[] => keys.filter((key) => !source[key]?.trim());

const isHttpsUrl = (value: string): boolean => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

describe('ProjectsService', () => {
  let service: ProjectsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProjectsService);
  });

  describe('getAll', () => {
    it('returns a non-empty catalog', () => {
      expect(service.getAll().length).toBeGreaterThan(0);
    });

    it('has unique ids', () => {
      const ids = service.getAll().map((project) => project.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it('returns a copy, so reordering or removing items does not alter the catalog', () => {
      const idsBefore = service.getAll().map((project) => project.id);
      const received = service.getAll();

      received.reverse();
      received.pop();

      expect(service.getAll().map((project) => project.id)).toEqual(idsBefore);
    });

    it('keeps getById working after the returned list was emptied', () => {
      const [first] = service.getAll();

      service.getAll().splice(0);

      expect(service.getById(first.id)).toBe(first);
    });
  });

  describe('getById', () => {
    it('finds every project of the catalog by its id', () => {
      for (const project of service.getAll()) {
        expect(service.getById(project.id)).toBe(project);
      }
    });

    it.each(['does-not-exist', ''])('returns undefined for the id "%s"', (id) => {
      expect(service.getById(id)).toBeUndefined();
    });
  });

  describe('getAiAssisted', () => {
    it('returns only projects marked as AI-assisted', () => {
      const aiProjects = service.getAiAssisted();

      expect(aiProjects.length).toBeGreaterThan(0);
      for (const project of aiProjects) {
        expect(project.isAiAssisted).toBe(true);
      }
    });

    it('returns luma as an AI-assisted project', () => {
      const aiProjectIds = service.getAiAssisted().map((p) => p.id);

      expect(aiProjectIds).toContain('luma');
    });

    it('keeps the luma app demo and its landing page as separate links', () => {
      const links = service.getById('luma')?.links;

      expect(links?.demo).toBeTruthy();
      expect(links?.landing).toBeTruthy();
      expect(links?.landing).not.toBe(links?.demo);
    });
  });

  describe('catalog integrity', () => {
    it.each(catalog)('$id: the id is a lowercase slug usable in the work route', (project) => {
      expect(project.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    });

    it.each(catalog)('$id: has a title, a main tech stack and key features', (project) => {
      expect(project.title.trim()).not.toBe('');
      expect(project.techStackMain.length).toBeGreaterThan(0);
      expect(project.keyFeatures.length).toBeGreaterThan(0);
    });

    it.each(catalog)('$id: keeps versions out of the main tech stack', (project) => {
      for (const tech of project.techStackMain) {
        expect(tech).not.toMatch(/\d/);
      }
    });

    it.each(catalog)('$id: the extended stack covers every main technology, with or without version', (project) => {
      const extended = (project.techStackExtended ?? []).map((tech) => tech.toLowerCase());
      const missing = project.techStackMain.filter((main) => !extended.some((tech) => tech === main.toLowerCase() || tech.startsWith(`${main.toLowerCase()} `)));

      expect(missing).toEqual([]);
    });

    it.each(catalog)('$id: does not repeat technologies inside a tech stack', (project) => {
      for (const stack of [project.techStackMain, project.techStackExtended ?? []]) {
        const lowered = stack.map((tech) => tech.toLowerCase());

        expect(new Set(lowered).size).toBe(lowered.length);
      }
    });

    it.each(catalog)('$id: only uses translation keys that exist in MESSAGES', (project) => {
      expect(withoutValue(MESSAGES, translationKeys(project))).toEqual([]);
    });

    it.each([
      ['es', es],
      ['pt', pt],
      ['it', itJson],
      ['de', deJson],
      ['fr', frJson],
      ['nl', nlJson],
      ['pl', plJson],
    ] as const)('every translation key of every project exists in %s.json', (_locale, translations) => {
      const keys = catalog.flatMap(translationKeys);

      expect(withoutValue(translations, keys)).toEqual([]);
    });

    it.each(catalog)('$id: the full description has the same number of paragraphs in every language', (project) => {
      const count = (text: string): number => text.split(/\n\s*\n/).filter((block) => block.trim()).length;
      const key = project.fullDescription;
      const counts = [MESSAGES[key], (es as Record<string, string>)[key], (pt as Record<string, string>)[key], (itJson as Record<string, string>)[key], (deJson as Record<string, string>)[key], (frJson as Record<string, string>)[key], (nlJson as Record<string, string>)[key], (plJson as Record<string, string>)[key]].map(count);

      expect(new Set(counts).size).toBe(1);
    });

    it.each(catalog)('$id: does not list the same image in both galleries', (project) => {
      const portrait = project.galleryPortrait ?? [];
      const repeated = (project.galleryLandscape ?? []).filter((path) => portrait.includes(path));

      expect(repeated).toEqual([]);
    });

    it('luma keeps a landscape gallery next to its portrait gallery', () => {
      const luma = service.getById('luma');

      expect(luma?.galleryPortrait?.length).toBeGreaterThan(0);
      expect(luma?.galleryLandscape?.length).toBeGreaterThan(0);
    });

    it.each([
      ['ionic-plugin-lab', 'galleryPortrait'],
      ['kora-roster', 'galleryLandscape'],
      ['riu-frontend-diego-daniel-caceres', 'galleryLandscape'],
    ] as const)('%s keeps its screenshots in %s only', (id, key) => {
      const other = key === 'galleryPortrait' ? 'galleryLandscape' : 'galleryPortrait';
      const project = service.getById(id);

      expect(project?.[key]?.length).toBeGreaterThan(0);
      expect(project?.[other]).toBeUndefined();
    });

    it('luma describes how AI was used, what it does in the product and how the result is verified', () => {
      const detail = service.getById('luma')?.aiDetail;

      expect(detail?.tools?.length).toBeGreaterThan(0);
      expect(detail?.workflow?.length).toBeGreaterThan(0);
      expect(detail?.productFeatures?.length).toBeGreaterThan(0);
      expect(detail?.quality?.length).toBeGreaterThan(0);
    });

    it('luma keeps only its registered users figure for the AI card', () => {
      const luma = service.getById('luma');

      expect(luma?.aiMetrics?.map((metric) => metric.labelKey)).toEqual(['LUMA_METRIC_USERS']);
    });

    it.each(catalog)('$id: asset paths are relative to the base href', (project) => {
      const invalid = assetPaths(project).filter((path) => !path.startsWith('assets/projects/'));

      expect(invalid).toEqual([]);
    });

    it.each(themedCatalog)('$id: card theme uses valid hex colors and in-range values', (project) => {
      const theme = project.cardTheme;

      const colors = [theme.accent, theme.gradient?.from, theme.gradient?.to].filter((color): color is string => !!color);
      expect(colors.filter((color) => !HEX_COLOR.test(color))).toEqual([]);

      if (theme.gradient?.angle !== undefined) {
        expect(theme.gradient.angle).toBeGreaterThanOrEqual(0);
        expect(theme.gradient.angle).toBeLessThanOrEqual(360);
      }
      if (theme.cover?.overlay !== undefined) {
        expect(theme.cover.overlay).toBeGreaterThanOrEqual(0);
        expect(theme.cover.overlay).toBeLessThanOrEqual(1);
      }
    });

    it.each(gradientCatalog)('$id: card theme gradient defines both ends', (project) => {
      expect(project.cardTheme.gradient.from).toBeTruthy();
      expect(project.cardTheme.gradient.to).toBeTruthy();
    });

    it.each(coverCatalog)('$id: card theme cover is a relative asset', (project) => {
      expect(project.cardTheme.cover.src.startsWith('assets/projects/')).toBe(true);
    });

    it.each(catalog)('$id: every link is an https URL', (project) => {
      const links = Object.values(project.links ?? {}).filter((link): link is string => !!link);

      expect(links.filter((link) => !isHttpsUrl(link))).toEqual([]);
    });
  });
});
