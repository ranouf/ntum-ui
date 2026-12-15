import { renderStandalone } from '@ntum-ui/testing';
import { NtumDialogComponent } from './dialog.component';

describe('NtumDialogComponent', () => {
  it('opens a named native dialog and closes from its named control', async () => {
    const fixture = await renderStandalone(NtumDialogComponent, { title: 'Edit project' });
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(false);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBe(dialog.querySelector('h2')?.id);
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);
    const close = dialog.querySelector('ntum-button > button') as HTMLButtonElement;
    expect(close.classList.contains('ntum-button--outline')).toBe(true);
    expect(close.querySelector('svg')).not.toBeNull();
    close.click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(dismissed).toHaveBeenCalledOnce();
  });
});
