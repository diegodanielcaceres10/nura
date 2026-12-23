import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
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
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly consent = inject(ConsentService);
  protected readonly lang = inject(LocaleService).getCurrentLocale();
  // The root path is the language selector: the question waits for a page in the chosen language.
  protected readonly isVisible = computed(() => this.consent.isPromptOpen() && this.url().split(/[?#]/)[0] !== '/');
}
