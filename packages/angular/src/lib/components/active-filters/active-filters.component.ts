import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  QueryList,
  SimpleChanges,
  inject,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NtumBadgeComponent } from '../badge/badge.component';
import { NtumButtonComponent } from '../button/button.component';
import { NtumButtonVariant } from '../button/button.types';
import { NtumActiveFilterValueDirective } from './active-filter-value.directive';

export interface NtumActiveFilter {
  key: string;
  label: string;
  value: string;
}

interface RenderedFilter extends NtumActiveFilter {
  rawValue: unknown;
  controlName?: string;
  index?: number;
}

/** Removable tags driven by a reactive form or a published explicit filter list. */
@Component({
  selector: 'ntum-active-filters',
  standalone: true,
  imports: [NgTemplateOutlet, NtumBadgeComponent, NtumButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ntum-active-filters" [attr.aria-label]="label">
      @if (renderedFilters.length) {
        <ul>
          @for (filter of renderedFilters; track filter.key) {
            <li>
              <ntum-badge
                variant="tag"
                [label]="filter.label"
                [removeLabel]="'Remove ' + filter.label + ' filter'"
                (remove)="remove(filter)"
              >
                {{ filter.label
                }}{{ valueTemplate(filter.controlName) || filter.value ? ': ' : '' }}
                @if (valueTemplate(filter.controlName); as template) {
                  <ng-container
                    [ngTemplateOutlet]="template"
                    [ngTemplateOutletContext]="{ $implicit: filter.rawValue }"
                  />
                } @else {
                  {{ filter.value }}
                }
              </ntum-badge>
            </li>
          }
        </ul>
        <ntum-button class="ntum-active-filters-clear" [variant]="outlineVariant" (click)="clear()">
          {{ clearLabel }}
        </ntum-button>
      } @else if (!form) {
        <p>No active filters</p>
      }
    </section>
  `,
  styles: `
    .ntum-active-filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ntum-space-3);
      color: var(--ntum-foreground);
      font: inherit;
    }
    .ntum-active-filters ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ntum-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ntum-active-filters li {
      display: inline-flex;
      align-items: center;
    }
    .ntum-active-filters p {
      margin: 0;
      color: var(--ntum-muted);
    }
  `,
})
export class NtumActiveFiltersComponent implements OnChanges, OnDestroy {
  protected readonly outlineVariant = NtumButtonVariant.Outline;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private formSubscription = Subscription.EMPTY;
  @ContentChildren(NtumActiveFilterValueDirective)
  private valueDefinitions?: QueryList<NtumActiveFilterValueDirective>;
  @Input() public label = 'Active filters';
  @Input() public clearLabel = 'Clear all filters';
  @Input() public filters: readonly NtumActiveFilter[] = [];
  @Input() public form: FormGroup | null = null;
  @Input() public controlLabels: Readonly<Record<string, string>> = {};
  @Output() public readonly removed = new EventEmitter<string>();
  @Output() public readonly cleared = new EventEmitter<void>();
  @Output() public readonly activeFiltersCountChange = new EventEmitter<number>();
  protected renderedFilters: readonly RenderedFilter[] = [];

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['form']) {
      this.formSubscription.unsubscribe();
      this.formSubscription =
        this.form?.valueChanges.subscribe(() => this.updateFilters()) ?? Subscription.EMPTY;
    }
    if (changes['form'] || changes['filters'] || changes['controlLabels']) this.updateFilters();
  }

  public ngOnDestroy(): void {
    this.formSubscription.unsubscribe();
  }

  protected valueTemplate(
    controlName: string | undefined,
  ): NtumActiveFilterValueDirective['template'] | null {
    if (!controlName) return null;
    return (
      this.valueDefinitions?.find((definition) =>
        Array.isArray(definition.controlName)
          ? definition.controlName.includes(controlName)
          : definition.controlName === controlName,
      )?.template ?? null
    );
  }

  protected remove(filter: RenderedFilter): void {
    if (this.form && filter.controlName) {
      const control = this.form.controls[filter.controlName] as FormControl<unknown>;
      if (filter.index !== undefined && Array.isArray(control.value)) {
        control.setValue(control.value.filter((_, index) => index !== filter.index));
      } else {
        control.reset();
      }
    } else {
      this.removed.emit(filter.key);
    }
  }

  protected clear(): void {
    if (this.form) this.form.reset();
    else this.cleared.emit();
  }

  private updateFilters(): void {
    this.renderedFilters = this.form
      ? Object.entries(this.form.value).flatMap(([controlName, value]) => {
          const control = this.form?.controls[controlName] as FormControl<unknown>;
          if (Object.is(value, control.defaultValue) || isEmpty(value)) return [];
          const values = Array.isArray(value) ? value : [value];
          return values.map((rawValue, index) => ({
            key: `${controlName}:${Array.isArray(value) ? index : 'single'}`,
            controlName,
            index: Array.isArray(value) ? index : undefined,
            label: this.controlLabels[controlName] ?? controlName,
            value: typeof rawValue === 'object' ? '' : String(rawValue).trim(),
            rawValue,
          }));
        })
      : this.filters.map((filter) => ({ ...filter, rawValue: filter.value }));
    this.activeFiltersCountChange.emit(this.renderedFilters.length);
    this.changeDetector.markForCheck();
  }
}

function isEmpty(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (value instanceof Date) return false;
  if (typeof value === 'object') return Object.values(value).every(isEmpty);
  return false;
}
