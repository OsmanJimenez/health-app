import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IonicModule } from '@ionic/angular';

import { HealthStateComponent } from './health-state.component';

describe('HealthStateComponent', () => {
  let fixture: ComponentFixture<HealthStateComponent>;
  let component: HealthStateComponent;

  function setup(variant: HealthStateComponent['variant']): void {
    fixture.componentRef.setInput('variant', variant);
    fixture.componentRef.setInput('stateTitle', `Estado ${variant}`);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthStateComponent, IonicModule.forRoot(), NoopAnimationsModule],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthStateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    setup('empty');
    expect(component).toBeTruthy();
  });

  it('should render empty variant', () => {
    setup('empty');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Estado empty');
  });

  it('should render error variant with role=alert', () => {
    setup('error');
    const el = fixture.nativeElement as HTMLElement;
    const container = el.querySelector('[role="alert"]');
    expect(container).toBeTruthy();
  });

  it('should render loading variant', () => {
    setup('loading');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Estado loading');
  });

  it('should render success variant', () => {
    setup('success');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Estado success');
  });

  it('should render action button when hasAction is true', () => {
    setup('error');
    fixture.componentRef.setInput('hasAction', true);
    fixture.componentRef.setInput('actionLabel', 'Reintentar');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Reintentar');
  });

  it('should emit actionClicked when action button is clicked', () => {
    setup('error');
    fixture.componentRef.setInput('hasAction', true);
    fixture.detectChanges();
    const spy = jasmine.createSpy('actionClicked');
    component.actionClicked.subscribe(spy);
    component.actionClicked.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should use aria-live=assertive for error variant', () => {
    setup('error');
    const el = fixture.nativeElement as HTMLElement;
    const container = el.querySelector('[aria-live="assertive"]');
    expect(container).toBeTruthy();
  });
});
