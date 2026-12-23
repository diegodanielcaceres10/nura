import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent/consent.service';
import { LocaleService } from '../../services/locale/locale.service';
import { TranslateKeyPipe } from '../../services/translate/translate-key.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-consent-banner',
  imports: [RouterLink, TranslateKeyPipe],
  templateUrl: './consent-banner.component.html',
  styleUrl: './consent-banner.component.scss',
  host: { 'aria-live': 'polite' },
})
export class ConsentBannerComponent {
  protected readonly consent = inject(ConsentService);
  protected readonly lang = inject(LocaleService).getCurrentLocale();
}
