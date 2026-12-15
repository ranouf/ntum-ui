import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonSize, NtumButtonVariant } from '../button/button.types';

export interface NtumStep {
  id: string;
  label: string;
}

/** Ordered progress navigation that permits returning to completed steps. */
@Component({
  selector: 'ntum-stepper',
  standalone: true,
  imports: [NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ntum-stepper" [attr.aria-label]="label">
      <ol>
        @for (step of steps; track step.id; let index = $index) {
          <li [class.ntum-stepper-complete]="index < currentIndex">
            <span class="ntum-stepper-number" aria-hidden="true">{{ index + 1 }}</span>
            @if (index < currentIndex && allowPrevious) {
              <ntum-button
                [variant]="outlineVariant"
                [size]="smallSize"
                [label]="'Go to ' + step.label"
                (click)="goTo(step.id)"
              >
                {{ step.label }}
              </ntum-button>
            } @else if (index === currentIndex) {
              <span aria-current="step">{{ step.label }}</span>
            } @else {
              <span>{{ step.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .ntum-stepper {
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-stepper ol {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-4);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-stepper li {
      display: inline-flex;
      align-items: center;
      gap: var(--ntum-space-2);
    }
    .ntum-stepper-number {
      display: inline-grid;
      place-items: center;
      width: var(--ntum-control-height);
      height: var(--ntum-control-height);
      border: 1px solid var(--ntum-border);
      border-radius: 50%;
      background: var(--ntum-surface);
    }
    .ntum-stepper-complete .ntum-stepper-number {
      border-color: var(--ntum-primary);
      color: var(--ntum-primary);
    }
    .ntum-stepper [aria-current='step'] {
      font-weight: 700;
    }
  `,
})
export class NtumStepperComponent {
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  protected readonly smallSize = NtumButtonSize.Small;
  @Input() public label = 'Progress';
  @Input() public steps: readonly NtumStep[] = [];
  @Input() public currentId = '';
  @Input() public allowPrevious = true;
  @Output() public readonly currentIdChange = new EventEmitter<string>();

  protected get currentIndex(): number {
    const index = this.steps.findIndex((step) => step.id === this.currentId);
    return index >= 0 ? index : 0;
  }
  protected goTo(id: string): void {
    const index = this.steps.findIndex((step) => step.id === id);
    if (this.allowPrevious && index >= 0 && index < this.currentIndex) {
      this.currentId = id;
      this.currentIdChange.emit(id);
    }
  }
}
