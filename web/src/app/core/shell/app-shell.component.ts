import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnalyticsService } from '../services/analytics/analytics.service';
import { TranslateKeyPipe } from '../services/translate/translate-key.pipe';
import { ConsentBannerComponent } from './consent-banner/consent-banner.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, TranslateKeyPipe, ConsentBannerComponent],
  templateUrl: './app-shell.component.html',
})
export class AppShellComponent {
  constructor() {
    // Nothing else asks for this service: creating it here makes it follow the consent choice.
    inject(AnalyticsService);
  }
}
