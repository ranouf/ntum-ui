import { TestBed } from '@angular/core/testing';
import { LucideInfo } from '@lucide/angular';
import { NtumConfirmationDialogComponent } from './confirmation-dialog.component';

describe('NtumConfirmationDialogComponent', () => {
  it('announces the question and emits one confirmation', async () => {
    await TestBed.configureTestingModule({
      imports: [NtumConfirmationDialogComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(NtumConfirmationDialogComponent);
    fixture.componentRef.setInput('title', 'Delete project?');
    fixture.componentRef.setInput('message', 'This cannot be undone.');
    fixture.componentRef.setInput('danger', true);
    fixture.componentRef.setInput('icon', LucideInfo);
    fixture.componentRef.setInput('warning', {
      title: 'Permanent change',
      description: 'Check related items.',
    });
    fixture.componentRef.setInput('important', { label: 'Affected project', message: 'Atlas' });
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-describedby')).toBe(dialog.querySelector('p')?.id);
    expect(dialog.querySelector('.ntum-confirmation-heading svg')).not.toBeNull();
    expect(dialog.textContent).toContain('Permanent change');
    expect(dialog.textContent).toContain('Affected project');
    const buttons = dialog.querySelectorAll(
      'ntum-button > button',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].classList.contains('ntum-button--outline')).toBe(true);
    expect(buttons[1].classList.contains('ntum-button--danger')).toBe(true);
    const confirmed = vi.fn();
    const cancelled = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    fixture.componentInstance.cancelled.subscribe(cancelled);
    buttons[1].click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(confirmed).toHaveBeenCalledOnce();
    expect(cancelled).not.toHaveBeenCalled();
  });
});
