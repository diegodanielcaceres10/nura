import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header-component/header-component';
import { FooterComponent } from '../../shared/components/footer-component/footer-component';
import { ProjectCardComponent } from '../../shared/components/project-card/project-card.component';
import { TranslateKeyPipe } from '../../core/services/translate/translate-key.pipe';
import { ProjectsService } from '../../core/services/projects/projects.service';
import { LocaleService } from '../../core/services/locale/locale.service';
import { ProjectItem } from '../../core/models/project.model';
import { SafeUrlPipe } from '../../core/services/url/safe-url.pipe';

const GALLERY_TABS = ['portrait', 'landscape'] as const;
type GalleryTab = (typeof GALLERY_TABS)[number];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-work-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, ProjectCardComponent, TranslateKeyPipe, SafeUrlPipe],
  templateUrl: './work-page.html',
  styleUrl: './work-page.scss',
})
export class WorkPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly projectsService = inject(ProjectsService);
  private readonly localeService = inject(LocaleService);

  protected readonly project = signal<ProjectItem | null>(null);
  protected readonly notFound = signal(false);
  protected readonly galleryTab = signal<GalleryTab>('portrait');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notFound.set(true);
      return;
    }

    const found = this.projectsService.getById(id);
    if (found) {
      this.project.set(found);
    } else {
      this.notFound.set(true);
    }
  }

  protected selectGalleryTab(tab: GalleryTab): void {
    this.galleryTab.set(tab);
  }

  // Arrow keys, Home and End move the selection (WAI-ARIA tabs pattern); the focus follows it.
  protected onGalleryTabKeydown(event: KeyboardEvent): void {
    const last = GALLERY_TABS.length - 1;
    const current = GALLERY_TABS.indexOf(this.galleryTab());
    let next: GalleryTab;

    switch (event.key) {
      case 'ArrowRight':
        next = current === last ? 'portrait' : 'landscape';
        break;
      case 'ArrowLeft':
        next = current === 0 ? 'landscape' : 'portrait';
        break;
      case 'Home':
        next = 'portrait';
        break;
      case 'End':
        next = 'landscape';
        break;
      default:
        return;
    }

    event.preventDefault();
    this.galleryTab.set(next);
    (event.currentTarget as HTMLElement).closest('[role="tablist"]')?.querySelector<HTMLElement>(`#work-gallery-tab-${next}`)?.focus();
  }

  protected goBack(): void {
    const lang = this.localeService.getCurrentLocale();
    this.router.navigate(['/', lang], { fragment: 'projects' });
  }

  // Exposes the theme as CSS custom properties so the SCSS stays the single source of styling.
  protected cardThemeVars(project: ProjectItem | null): Record<string, string> {
    if (!project) return {};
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
}
