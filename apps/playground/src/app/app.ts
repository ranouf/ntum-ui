import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NtumButtonComponent } from 'ntum-ui';

@Component({
  imports: [NtumButtonComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
