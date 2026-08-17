import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IonicModule } from '@ionic/angular';

import { HealthTextFieldComponent } from './health-text-field.component';

describe('HealthTextFieldComponent', () => {
  let fixture: ComponentFixture<HealthTextFieldComponent>;
  let component: HealthTextFieldComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HealthTextFieldComponent,
        ReactiveFormsModule,
        IonicModule.forRoot(),
        NoopAnimationsModule,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthTextFieldComponent);
    component = fixture.componentInstance;
    component.fieldLabel = 'Nombre';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should write value via writeValue', () => {
    component.writeValue('Hola');
    expect(component.control.value).toBe('Hola');
  });

  it('should propagate changes via registerOnChange', () => {
    const spy = jasmine.createSpy('onChange');
    component.registerOnChange(spy);
    component.control.setValue('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should disable control via setDisabledState', () => {
    component.setDisabledState(true);
    expect(component.control.disabled).toBeTrue();
  });

  it('should enable control via setDisabledState false', () => {
    component.setDisabledState(true);
    component.setDisabledState(false);
    expect(component.control.enabled).toBeTrue();
  });

  it('should not show error before touched', () => {
    component.errorMessage = 'Campo requerido';
    fixture.detectChanges();
    expect(component.showError).toBeFalse();
  });

  it('should show error after touched', () => {
    component.errorMessage = 'Campo requerido';
    component.control.markAsTouched();
    fixture.detectChanges();
    expect(component.showError).toBeTrue();
  });

  it('should work with reactive form control', () => {
    const externalControl = new FormControl('inicial');
    const spy = jasmine.createSpy('onChange');
    component.registerOnChange(spy);
    component.writeValue(externalControl.value ?? '');
    expect(component.control.value).toBe('inicial');
  });
});
