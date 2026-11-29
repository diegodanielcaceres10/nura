import { Directive, ElementRef, Input, OnDestroy, OnInit, Renderer2, inject } from '@angular/core';
import { ScrollAnimateService } from '../../../core/services/scroll/scroll-animate.service';

export type RevealType = 'fade-up' | 'fade-down' | 'fade-in' | 'fade-left' | 'fade-right' | 'scale-up';

@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly scrollAnimate = inject(ScrollAnimateService);

  @Input('appScrollReveal') type: RevealType | '' = 'fade-up';
  @Input() revealType?: RevealType;
  @Input() revealDelay = 0;
  @Input() revealDuration = 650;
  @Input() revealDistance = 20;
  @Input() revealOnce = true;
  @Input() revealSelector?: string;
  @Input() revealStaggerDelay = 70;

  ngOnInit(): void {
    const element = this.el.nativeElement;

    if (this.scrollAnimate.prefersReducedMotion) {
      this.revealImmediately(element);
      return;
    }

    if (this.revealSelector) {
      this.observeChildren(element, this.revealSelector, this.revealType || this.type || 'fade-up');
      return;
    }

    this.observeElement(element, this.revealType || this.type || 'fade-up');
  }

  private revealImmediately(element: HTMLElement): void {
    this.renderer.addClass(element, 'revealed');
    if (this.revealSelector) {
      this.getChildren(element, this.revealSelector).forEach((child) => this.renderer.addClass(child, 'revealed'));
    }
  }

  private observeChildren(element: HTMLElement, selector: string, animationType: RevealType): void {
    const children = this.getChildren(element, selector);
    children.forEach((child, index) => {
      this.applyRevealStyles(child, (this.revealDelay || 0) + index * this.revealStaggerDelay);
      this.renderer.addClass(child, 'reveal-init');
      this.renderer.addClass(child, `reveal-${animationType}`);
    });

    this.scrollAnimate.observe(
      element,
      () => {
        this.renderer.addClass(element, 'revealed');
        children.forEach((child) => this.renderer.addClass(child, 'revealed'));
      },
      { once: this.revealOnce }
    );
  }

  private observeElement(element: HTMLElement, animationType: RevealType): void {
    this.applyRevealStyles(element, this.revealDelay > 0 ? this.revealDelay : undefined);
    this.renderer.addClass(element, 'reveal-init');
    this.renderer.addClass(element, `reveal-${animationType}`);

    this.scrollAnimate.observe(
      element,
      () => {
        this.renderer.addClass(element, 'revealed');
      },
      { once: this.revealOnce }
    );
  }

  private getChildren(element: HTMLElement, selector: string): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>(selector));
  }

  private applyRevealStyles(element: HTMLElement, delay?: number): void {
    if (delay !== undefined) {
      element.style.setProperty('--reveal-delay', `${delay}ms`);
    }
    if (this.revealDuration !== 650) {
      element.style.setProperty('--reveal-duration', `${this.revealDuration}ms`);
    }
    if (this.revealDistance !== 20) {
      element.style.setProperty('--reveal-distance', `${this.revealDistance}px`);
    }
  }

  ngOnDestroy(): void {
    this.scrollAnimate.unobserve(this.el.nativeElement);
  }
}
