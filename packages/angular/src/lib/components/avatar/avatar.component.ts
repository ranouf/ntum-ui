import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';

/** A named avatar that falls back to initials when no image is available. */
@Component({
  selector: 'ntum-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ntum-avatar"
      [class.ntum-avatar--small]="size === 'small'"
      [class.ntum-avatar--large]="size === 'large'"
    >
      @if (src && !imageFailed) {
        <img [src]="src" [alt]="name" (error)="imageFailed = true" />
      } @else {
        <span role="img" [attr.aria-label]="name">{{ initials }}</span>
      }
    </span>
  `,
  styles: `
    .ntum-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--ntum-control-height);
      height: var(--ntum-control-height);
      overflow: hidden;
      border-radius: 50%;
      background: var(--ntum-secondary);
      color: var(--ntum-secondary-foreground);
      font: inherit;
      font-size: var(--ntum-font-size-small);
      font-weight: 700;
    }
    .ntum-avatar--small {
      width: var(--ntum-control-height-small);
      height: var(--ntum-control-height-small);
    }
    .ntum-avatar--large {
      width: var(--ntum-control-height-large);
      height: var(--ntum-control-height-large);
      font-size: var(--ntum-font-size-base);
    }
    .ntum-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class NtumAvatarComponent implements OnChanges {
  @Input({ required: true }) public name!: string;
  @Input() public src: string | null = null;
  @Input() public size: 'small' | 'medium' | 'large' = 'medium';
  protected imageFailed = false;

  public ngOnChanges(): void {
    this.imageFailed = false;
  }

  protected get initials(): string {
    return this.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase() ?? '')
      .join('');
  }
}
