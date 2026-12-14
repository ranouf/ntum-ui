import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { NtumAvatarComponent, NtumBadgeComponent, NtumButtonComponent } from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [NtumAvatarComponent, NtumBadgeComponent, NtumButtonComponent],
  template: `
    <ntum-button>Packaged button</ntum-button>
    <ntum-badge variant="success">Ready</ntum-badge>
    <ntum-avatar name="Ada Lovelace" />
  `,
})
class App {}

bootstrapApplication(App);
