import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthProgressComponent } from './health-progress.component';

describe('HealthProgressComponent', () => {
  let fixture: ComponentFixture<HealthProgressComponent>;
  let component: HealthProgressComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthProgressComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be indeterminate when no value provided', () => {
    expect(component.isIndeterminate).toBeTrue();
  });

  it('should be determinate when value is set', () => {
    fixture.componentRef.setInput('value', 60);
    fixture.detectChanges();
    expect(component.isIndeterminate).toBeFalse();
  });

  it('should be indeterminate when indeterminate input is true', () => {
    fixture.componentRef.setInput('value', 50);
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(component.isIndeterminate).toBeTrue();
  });

  it('should have accessible label', () => {
    fixture.componentRef.setInput('accessibleLabel', 'Procesando');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const labeled = el.querySelector('[aria-label]');
    expect(labeled?.getAttribute('aria-label')).toBe('Procesando');
  });

  it('should render circular mode', () => {
    fixture.componentRef.setInput('mode', 'circular');
    fixture.detectChanges();
    const spinner = (fixture.nativeElement as HTMLElement).querySelector('ion-spinner');
    expect(spinner).toBeTruthy();
  });
});
