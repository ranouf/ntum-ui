import { ChangeDetectionStrategy, Component, ElementRef, inject, Input } from '@angular/core';

/** Named action toolbar with arrow-key navigation between enabled controls. */
@Component({
  selector: 'ntum-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div
    class="ntum-toolbar"
    role="toolbar"
    [attr.aria-label]="label"
    (keydown)="onKeydown($event)"
  >
    <ng-content />
  </div>`,
  styles: `
    .ntum-toolbar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
      padding: var(--ntum-space-2);
      border: 1px solid var(--ntum-border);
      border-radius: var(--ntum-radius);
      background: var(--ntum-surface);
      color: var(--ntum-foreground);
    }
  `,
})
export class NtumToolbarComponent {
  @Input({ required: true }) public label!: string;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected onKeydown(event: KeyboardEvent): void {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    const controls = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled)',
      ),
    );
    if (!controls.length) return;
    event.preventDefault();
    const current = controls.indexOf(event.target as HTMLElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? controls.length - 1
          : (current + (event.key === 'ArrowRight' ? 1 : -1) + controls.length) % controls.length;
    controls[next]?.focus();
  }
}
