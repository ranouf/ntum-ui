import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  NtumAvatarComponent,
  NtumBadgeComponent,
  NtumButtonComponent,
  NtumInputComponent,
} from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    NtumAvatarComponent,
    NtumBadgeComponent,
    NtumButtonComponent,
    NtumInputComponent,
  ],
  template: `
    <ntum-button>Packaged button</ntum-button>
    <ntum-badge variant="success">Ready</ntum-badge>
    <ntum-avatar name="Ada Lovelace" />
    <ntum-input label="Name" [formControl]="name" [required]="true" />
  `,
})
class App {
  protected readonly name = new FormControl('Ada', { nonNullable: true });
}

bootstrapApplication(App);
