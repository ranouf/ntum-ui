import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  NtumAvatarComponent,
  NtumBadgeComponent,
  NtumButtonComponent,
  NtumInputComponent,
  NtumTextareaComponent,
} from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    NtumAvatarComponent,
    NtumBadgeComponent,
    NtumButtonComponent,
    NtumInputComponent,
    NtumTextareaComponent,
  ],
  template: `
    <ntum-button>Packaged button</ntum-button>
    <ntum-badge variant="success">Ready</ntum-badge>
    <ntum-avatar name="Ada Lovelace" />
    <ntum-input label="Name" [formControl]="name" [required]="true" />
    <ntum-textarea label="Notes" [formControl]="notes" />
  `,
})
class App {
  protected readonly name = new FormControl('Ada', { nonNullable: true });
  protected readonly notes = new FormControl('Consumer notes', { nonNullable: true });
}

bootstrapApplication(App);
