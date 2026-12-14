import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

/** Render a standalone component with public inputs in an isolated Angular test. */
export async function renderStandalone<T>(
  component: Type<T>,
  inputs: Record<string, unknown> = {},
) {
  await TestBed.configureTestingModule({ imports: [component] }).compileComponents();
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
