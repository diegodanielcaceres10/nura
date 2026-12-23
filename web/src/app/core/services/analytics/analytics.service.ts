import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ConsentService } from '../consent/consent.service';

declare global {
  interface Window {
    dataLayer?: ArrayLike<unknown>[];
  }
}

const DISABLE_FLAG = `ga-disable-${environment.analyticsId}`;
const ANALYTICS_COOKIE = /^_ga(_|$)/;

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly consent = inject(ConsentService);
  private isLoaded = false;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    effect(() => (this.consent.choice() === 'granted' ? this.enable() : this.disable()));
  }

  private enable(): void {
    Reflect.set(window, DISABLE_FLAG, false);
    if (this.isLoaded) return;
    this.isLoaded = true;

    const dataLayer = (window.dataLayer ??= []);
    const gtag: (...command: unknown[]) => void = function () {
      // gtag.js only processes `arguments` objects; a rest array would be ignored.
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
    gtag('js', new Date());
    gtag('config', environment.analyticsId, { send_page_view: true });

    const script = this.document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${environment.analyticsId}`;
    this.document.head.appendChild(script);
  }

  private disable(): void {
    Reflect.set(window, DISABLE_FLAG, true);

    const names = this.document.cookie.split('; ').map((cookie) => cookie.replace(/=.*/, ''));
    names.filter((name) => ANALYTICS_COOKIE.test(name)).forEach((name) => this.expireCookie(name));
  }

  // Analytics writes its cookies on the widest domain it can, so every parent domain is tried.
  private expireCookie(name: string): void {
    const labels = window.location.hostname.split('.');
    const domains = labels.map((_, index) => `; domain=.${labels.slice(index).join('.')}`);

    ['', ...domains].forEach((domain) => {
      this.document.cookie = `${name}=; path=/; max-age=0${domain}`;
    });
  }
}
