import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../../core/services/consent/consent.service';
import { LocaleService } from '../../../core/services/locale/locale.service';
import { TranslateKeyPipe } from '../../../core/services/translate/translate-key.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-footer-component',
  imports: [RouterLink, TranslateKeyPipe],
  templateUrl: './footer-component.html',
  styleUrl: './footer-component.scss',
})
export class FooterComponent {
  protected readonly consent = inject(ConsentService);
  protected readonly lang = inject(LocaleService).getCurrentLocale();
}
