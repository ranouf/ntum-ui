import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { NtumButtonComponent } from '@ntum-ui';

@Component({
  selector: 'app-root',
  imports: [NtumButtonComponent],
  template: `<ntum-button>Packaged button</ntum-button>`,
})
class App {}

bootstrapApplication(App);
