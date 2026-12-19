import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TitleComponent } from '../../../../shared/components/title/title.component';
import { ProjectCardComponent } from '../../../../shared/components/project-card/project-card.component';
import { ProjectsService } from '../../../../core/services/projects/projects.service';
import { AiProjectCardComponent } from './ai-project-card.component/ai-project-card.component';
import { TranslateKeyPipe } from '../../../../core/services/translate/translate-key.pipe';
import { LocaleService } from '../../../../core/services/locale/locale.service';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal/scroll-reveal.directive';
import { ProjectItem } from '../../../../core/models/project.model';
import { SafeUrlPipe } from '../../../../core/services/url/safe-url.pipe';

export type { AiDetail, AiMetric, ProjectCardCover, ProjectCardGradient, ProjectCardTheme, ProjectItem, ProjectLinks, ProjectMetrics, TechCategory } from '../../../../core/models/project.model';

const ALL_FILTER = 'all';

interface ProjectFilter {
  label: string;
  value: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-projects-component',
  standalone: true,
  imports: [TitleComponent, ProjectCardComponent, AiProjectCardComponent, TranslateKeyPipe, ScrollRevealDirective, SafeUrlPipe],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent {
  private readonly router = inject(Router);
  private readonly localeService = inject(LocaleService);
  private readonly projectsService = inject(ProjectsService);

  private readonly allProjects = this.projectsService.getAll();
  private readonly repositoryProjects = this.allProjects.filter((project) => !project.isAiAssisted);
  protected readonly aiAssistedProjects = this.allProjects.filter((project) => project.isAiAssisted);

  protected readonly projectFilters: ProjectFilter[] = [{ label: 'Todos', value: ALL_FILTER }, ...this.buildTechFilters(this.repositoryProjects)];

  protected readonly activeFilter = signal<string>(ALL_FILTER);

  protected readonly filteredProjects = computed(() => {
    const activeFilter = this.activeFilter();

    if (activeFilter === ALL_FILTER) {
      return this.repositoryProjects;
    }

    return this.repositoryProjects.filter((project) => this.matchesProjectFilter(project, activeFilter));
  });

  protected setActiveFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  // Exposes the theme as CSS custom properties so the SCSS stays the single source of styling.
  protected cardThemeVars(project: ProjectItem): Record<string, string> {
    const { accent, gradient, cover } = project.cardTheme ?? {};
    const vars: Record<string, string | undefined> = {
      '--card-accent': accent,
      '--card-from': gradient?.from,
      '--card-to': gradient?.to,
      '--card-angle': gradient?.angle === undefined ? undefined : `${gradient.angle}deg`,
      '--card-overlay': cover?.overlay === undefined ? undefined : String(cover.overlay),
    };

    return Object.fromEntries(Object.entries(vars).filter((entry): entry is [string, string] => entry[1] !== undefined));
  }

  protected navigateToProject(project: ProjectItem): void {
    const lang = this.localeService.getCurrentLocale();
    void this.router.navigate(['/', lang, 'work', project.id]);
  }

  // One filter per distinct techStackMain entry, most repeated across projects first.
  private buildTechFilters(projects: ProjectItem[]): ProjectFilter[] {
    const tally = new Map<string, { label: string; count: number }>();

    for (const project of projects) {
      const countedInProject = new Set<string>();

      for (const tech of project.techStackMain) {
        const value = this.toFilterValue(tech);
        if (!value || countedInProject.has(value)) {
          continue;
        }

        countedInProject.add(value);
        const entry = tally.get(value);
        if (entry) {
          entry.count++;
        } else {
          tally.set(value, { label: tech.trim(), count: 1 });
        }
      }
    }

    return [...tally.entries()].sort(([, a], [, b]) => b.count - a.count || a.label.localeCompare(b.label, 'en')).map(([value, { label }]) => ({ label, value }));
  }

  private toFilterValue(tech: string): string {
    return tech.trim().toLowerCase();
  }

  private matchesProjectFilter(project: ProjectItem, filter: string): boolean {
    const escaped = filter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchPattern = new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, 'i');

    return this.getProjectSearchTerms(project).some((term) => searchPattern.test(term));
  }

  private getProjectSearchTerms(project: ProjectItem): string[] {
    const techStackFull = project.techStackFull?.flatMap((category) => [category.category, ...category.items]) ?? [];

    return [...project.techStackMain, ...(project.techStackExtended ?? []), ...techStackFull];
  }
}
