import { AsyncPipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NtumButtonComponent, NtumButtonVariant } from 'ntum-ui';

@Component({
  imports: [AsyncPipe, NtumButtonComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly variants = NtumButtonVariant;
  protected readonly theme$ = new BehaviorSubject<'light' | 'dark'>('light');
  private readonly document = inject(DOCUMENT);

  protected toggleTheme(): void {
    const nextTheme = this.theme$.value === 'light' ? 'dark' : 'light';
    this.document.documentElement.dataset['theme'] = nextTheme;
    this.theme$.next(nextTheme);
  }
}
