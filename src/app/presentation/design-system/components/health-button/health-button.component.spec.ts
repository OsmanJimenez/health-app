import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { HealthButtonComponent } from './health-button.component';

describe('HealthButtonComponent', () => {
  let fixture: ComponentFixture<HealthButtonComponent>;
  let component: HealthButtonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthButtonComponent, IonicModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthButtonComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Guardar');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label text', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Guardar');
  });

  it('should be disabled when disabled input is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.disabled).toBeTrue();
  });

  it('should be disabled when loading', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.disabled).toBeTrue();
  });

  it('should emit clicked event on click', () => {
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

  it('should render outlined variant', () => {
    fixture.componentRef.setInput('variant', 'outlined');
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.getAttribute('fill')).toBe('outline');
  });

  it('should set type submit', () => {
    fixture.componentRef.setInput('type', 'submit');
    fixture.detectChanges();
    const btn = (fixture.nativeElement as HTMLElement).querySelector('ion-button');
    expect(btn?.type).toBe('submit');
  });
});
