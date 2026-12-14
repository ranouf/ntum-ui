import { AsyncPipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  NtumAvatarComponent,
  NtumBadgeComponent,
  NtumButtonComponent,
  NtumButtonGroupComponent,
  NtumButtonVariant,
  NtumCardComponent,
  NtumChipComponent,
  NtumFieldValueComponent,
  NtumIconComponent,
  NtumIconButtonComponent,
  NtumLinkComponent,
  NtumSeparatorComponent,
  NtumTitleComponent,
} from 'ntum-ui';

@Component({
  imports: [
    AsyncPipe,
    NtumAvatarComponent,
    NtumBadgeComponent,
    NtumButtonComponent,
    NtumButtonGroupComponent,
    NtumCardComponent,
    NtumChipComponent,
    NtumFieldValueComponent,
    NtumIconComponent,
    NtumIconButtonComponent,
    NtumLinkComponent,
    NtumSeparatorComponent,
    NtumTitleComponent,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly variants = NtumButtonVariant;
  protected readonly theme$ = new BehaviorSubject<'light' | 'dark'>('light');
  protected readonly count$ = new BehaviorSubject(0);
  protected readonly chipVisible$ = new BehaviorSubject(true);
  private readonly document = inject(DOCUMENT);

  protected toggleTheme(): void {
    const nextTheme = this.theme$.value === 'light' ? 'dark' : 'light';
    this.document.documentElement.dataset['theme'] = nextTheme;
    this.theme$.next(nextTheme);
  }

  protected increment(): void {
    this.count$.next(this.count$.value + 1);
  }

  protected removeChip(): void {
    this.chipVisible$.next(false);
  }

  protected restoreChip(): void {
    this.chipVisible$.next(true);
  }
}
