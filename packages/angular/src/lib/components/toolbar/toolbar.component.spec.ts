import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NtumToolbarComponent } from './toolbar.component';

@Component({
  imports: [NtumToolbarComponent],
  template:
    '<ntum-toolbar label="Editor actions"><button>Save</button><button disabled>Delete</button><button>Share</button></ntum-toolbar>',
})
class TestHost {}

describe('NtumToolbarComponent', () => {
  it('moves focus across enabled controls with arrow keys', async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const toolbar = fixture.nativeElement.querySelector('[role="toolbar"]') as HTMLElement;
    expect(toolbar.getAttribute('aria-label')).toBe('Editor actions');
    const buttons = toolbar.querySelectorAll('button');
    buttons[0].focus();
    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.nativeElement.ownerDocument.activeElement).toBe(buttons[2]);
  });
});
