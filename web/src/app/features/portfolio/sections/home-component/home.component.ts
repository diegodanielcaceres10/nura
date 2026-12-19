import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MESSAGES } from '../../../../core/i18n/messages';
import { LocaleService } from '../../../../core/services/locale/locale.service';
import { splitParagraphs } from '../../../../core/services/translate/split-paragraphs';
import { TranslateKeyPipe } from '../../../../core/services/translate/translate-key.pipe';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal/scroll-reveal.directive';

// A measured before/after pair; the larger value is drawn as the full-width bar.
export interface HomeMetricComparison {
  before: number;
  after: number;
  unit: string;
}

export interface HomeMetric {
  value: string;
  label: string;
  // Optional: slug of the case study that backs the figure.
  caseSlug?: string;
  comparison?: HomeMetricComparison;
}

export interface HomeComparisonBar {
  label: string;
  share: string;
}

export interface HomeMetricView extends HomeMetric {
  bars?: { before: HomeComparisonBar; after: HomeComparisonBar };
}

const HOME_METRICS: HomeMetric[] = [
  { value: '~60 → ~5 min', label: 'HOME_METRIC_01_LABEL', caseSlug: 'cicd-pipeline-automation', comparison: { before: 60, after: 5, unit: 'min' } },
  { value: '~50%', label: 'HOME_METRIC_02_LABEL', caseSlug: 'recurring-bugs-reduction' },
  { value: '~50%', label: 'HOME_METRIC_03_LABEL', caseSlug: 'cloud-storage-migration' },
  { value: '-60%', label: 'HOME_METRIC_04_LABEL', caseSlug: 'legacy-codebase-modernization' },
];

function toShare(amount: number, largest: number): string {
  return `${Math.round((amount / largest) * 10000) / 100}%`;
}

function toMetricView(metric: HomeMetric): HomeMetricView {
  const { comparison } = metric;
  if (!comparison) {
    return metric;
  }

  const largest = Math.max(comparison.before, comparison.after);

  return {
    ...metric,
    bars: {
      before: { label: `${comparison.before} ${comparison.unit}`, share: toShare(comparison.before, largest) },
      after: { label: `${comparison.after} ${comparison.unit}`, share: toShare(comparison.after, largest) },
    },
  };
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

  protected readonly descriptionParagraphs: string[] = splitParagraphs(MESSAGES['HOME_DESCRIPTION'] ?? '');

  protected readonly metrics: HomeMetricView[] = HOME_METRICS.map(toMetricView);

  protected currentLang = this.localeService.getCurrentLocale();
}
