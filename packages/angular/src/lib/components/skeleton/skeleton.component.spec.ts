import { TestBed } from '@angular/core/testing';
import { NtumSkeletonComponent } from './skeleton.component';

describe('NtumSkeletonComponent', () => {
  it('exposes loading status and customizable dimensions', async () => {
    await TestBed.configureTestingModule({ imports: [NtumSkeletonComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NtumSkeletonComponent);
    fixture.componentInstance.label = 'Loading project';
    fixture.componentInstance.width = '3rem';
    fixture.componentInstance.height = '3rem';
    fixture.componentInstance.shape = 'circle';
    fixture.detectChanges();
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    const shape = status.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(status.getAttribute('aria-label')).toBe('Loading project');
    expect(shape.classList.contains('ntum-skeleton-shape--circle')).toBe(true);
    expect(shape.style.width).toBe('3rem');
    expect(shape.style.height).toBe('3rem');
  });
});
