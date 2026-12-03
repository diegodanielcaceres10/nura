import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../../core/services/locale/locale.service';
import { TranslateKeyPipe } from '../../../../core/services/translate/translate-key.pipe';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal/scroll-reveal.directive';

export interface HomeMetric {
  value: string;
  label: string;
  // Optional: slug of the case study that backs the figure.
  caseSlug?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-component',
  standalone: true,
  imports: [RouterLink, TranslateKeyPipe, ScrollRevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly localeService = inject(LocaleService);

  protected readonly metrics: HomeMetric[] = [
    { value: '~60 → ~5 min', label: 'HOME_METRIC_01_LABEL', caseSlug: 'cicd-pipeline-automation' },
    { value: '~50%', label: 'HOME_METRIC_02_LABEL', caseSlug: 'recurring-bugs-reduction' },
    { value: '~50%', label: 'HOME_METRIC_03_LABEL', caseSlug: 'cloud-storage-migration' },
    { value: '-60%', label: 'HOME_METRIC_04_LABEL', caseSlug: 'legacy-codebase-modernization' },
  ];

  protected currentLang = this.localeService.getCurrentLocale();
}
