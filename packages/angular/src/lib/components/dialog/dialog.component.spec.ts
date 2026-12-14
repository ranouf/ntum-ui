import { TestBed } from '@angular/core/testing';
import { NtumDialogComponent } from './dialog.component';

describe('NtumDialogComponent', () => {
  it('opens a named native dialog and closes from its named control', async () => {
    await TestBed.configureTestingModule({ imports: [NtumDialogComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumDialogComponent);
    fixture.componentRef.setInput('title', 'Edit project');
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(false);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBe(dialog.querySelector('h2')?.id);
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);
    (dialog.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(dismissed).toHaveBeenCalledOnce();
  });
});
