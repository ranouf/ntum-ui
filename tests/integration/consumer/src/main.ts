import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  NtumAvatarComponent,
  NtumBadgeComponent,
  NtumButtonComponent,
  NtumCheckboxComponent,
  NtumInputComponent,
  NtumSwitchComponent,
  NtumTextareaComponent,
} from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    NtumAvatarComponent,
    NtumBadgeComponent,
    NtumButtonComponent,
    NtumCheckboxComponent,
    NtumInputComponent,
    NtumSwitchComponent,
    NtumTextareaComponent,
  ],
  template: `
    <ntum-button>Packaged button</ntum-button>
    <ntum-badge variant="success">Ready</ntum-badge>
    <ntum-avatar name="Ada Lovelace" />
    <ntum-input label="Name" [formControl]="name" [required]="true" />
    <ntum-textarea label="Notes" [formControl]="notes" />
    <ntum-checkbox label="Accept terms" [formControl]="accepted" [required]="true" />
    <ntum-switch label="Notifications" [formControl]="notifications" />
  `,
})
class App {
  protected readonly name = new FormControl('Ada', { nonNullable: true });
  protected readonly notes = new FormControl('Consumer notes', { nonNullable: true });
  protected readonly accepted = new FormControl(false, { nonNullable: true });
  protected readonly notifications = new FormControl(false, { nonNullable: true });
}

bootstrapApplication(App);
