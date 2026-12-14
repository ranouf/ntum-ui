import { TestBed } from '@angular/core/testing';
import { NtumConfirmationDialogComponent } from './confirmation-dialog.component';

describe('NtumConfirmationDialogComponent', () => {
  it('announces the question and emits one confirmation', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumConfirmationDialogComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumConfirmationDialogComponent);
    fixture.componentRef.setInput('title', 'Delete project?');
    fixture.componentRef.setInput('message', 'This cannot be undone.');
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-describedby')).toBe(dialog.querySelector('p')?.id);
    const confirmed = vi.fn();
    const cancelled = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    fixture.componentInstance.cancelled.subscribe(cancelled);
    (dialog.querySelector('.ntum-confirmation-confirm') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(confirmed).toHaveBeenCalledOnce();
    expect(cancelled).not.toHaveBeenCalled();
  });
});
