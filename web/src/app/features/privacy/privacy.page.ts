import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../core/services/locale/locale.service';
import { TranslateKeyPipe } from '../../core/services/translate/translate-key.pipe';
import { FooterComponent } from '../../shared/components/footer-component/footer-component';
import { HeaderComponent } from '../../shared/components/header-component/header-component';

const SECTIONS = ['CONTROLLER', 'DATA', 'PURPOSE', 'RETENTION', 'RECIPIENTS', 'RIGHTS'].map((id) => ({ title: `PRIVACY_${id}_TITLE`, text: `PRIVACY_${id}_TEXT` }));

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-privacy-page',
  imports: [HeaderComponent, FooterComponent, RouterLink, TranslateKeyPipe],
  templateUrl: './privacy.page.html',
  styleUrl: './privacy.page.scss',
})
export class PrivacyPage {
  protected readonly sections = SECTIONS;
  protected readonly lang = inject(LocaleService).getCurrentLocale();
}
