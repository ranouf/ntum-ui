import { TestBed } from '@angular/core/testing';
import { NtumChipComponent } from './chip.component';
import { vi } from 'vitest';

describe('NtumChipComponent', () => {
  it('names its remove action and emits only when enabled', async () => {
    await TestBed.configureTestingModule({ imports: [NtumChipComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumChipComponent);
    fixture.componentRef.setInput('label', 'Priority');
    fixture.componentRef.setInput('removable', true);
    fixture.detectChanges();
    const remove = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const removed = vi.fn();
    fixture.componentInstance.removed.subscribe(removed);
    expect(remove.getAttribute('aria-label')).toBe('Remove Priority');
    expect(remove.querySelector('svg path')).not.toBeNull();
    remove.click();
    expect(removed).toHaveBeenCalledOnce();
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(remove.disabled).toBe(true);
    remove.click();
    expect(removed).toHaveBeenCalledOnce();
  });
});
