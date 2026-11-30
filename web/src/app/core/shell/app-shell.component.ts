import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateKeyPipe } from '../services/translate/translate-key.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, TranslateKeyPipe],
  templateUrl: './app-shell.component.html',
})
export class AppShellComponent {}
