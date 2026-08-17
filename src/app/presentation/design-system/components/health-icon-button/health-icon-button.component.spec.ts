import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IonicModule } from '@ionic/angular';

import { HealthIconButtonComponent } from './health-icon-button.component';

describe('HealthIconButtonComponent', () => {
  let fixture: ComponentFixture<HealthIconButtonComponent>;
  let component: HealthIconButtonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthIconButtonComponent, IonicModule.forRoot(), NoopAnimationsModule],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthIconButtonComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('icon', 'add-outline');
    fixture.componentRef.setInput('accessibleLabel', 'Agregar');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have accessible label on button', () => {
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.getAttribute('aria-label')).toBe('Agregar');
  });

  it('should be disabled when disabled input is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.disabled).toBeTrue();
  });

  it('should emit clicked on click', () => {
    const spy = jasmine.createSpy('clicked');
    component.clicked.subscribe(spy);
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    btn?.click();
    expect(spy).toHaveBeenCalled();
  });

  it('should not emit clicked when disabled', () => {
    const spy = jasmine.createSpy('clicked');
    component.clicked.subscribe(spy);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    component.onClick();
    expect(spy).not.toHaveBeenCalled();
  });
});
