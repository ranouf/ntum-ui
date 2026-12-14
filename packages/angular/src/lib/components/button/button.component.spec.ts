import { renderStandalone } from '@ntum-ui/testing';
import { NtumButtonComponent } from './button.component';
import { NtumButtonSize, NtumButtonVariant } from './button.types';

describe('NtumButtonComponent', () => {
  it('uses a native button', async () => {
    const fixture = await renderStandalone(NtumButtonComponent);
    expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
  });

  it('applies public variants, sizes and disabled state', async () => {
    const fixture = await renderStandalone(NtumButtonComponent, {
      variant: NtumButtonVariant.Outline,
      size: NtumButtonSize.Large,
      disabled: true,
    });
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('ntum-button--outline')).toBe(true);
    expect(button.classList.contains('ntum-button--large')).toBe(true);
    expect(button.disabled).toBe(true);
  });
});
