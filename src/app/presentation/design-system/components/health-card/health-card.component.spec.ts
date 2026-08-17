import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthCardComponent } from './health-card.component';

describe('HealthCardComponent', () => {
  let fixture: ComponentFixture<HealthCardComponent>;
  let component: HealthCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthCardComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthCardComponent);
    component = fixture.componentInstance;
    component.title = 'Título de tarjeta';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display title', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Título de tarjeta');
  });

  it('should emit cardClicked when interactive and clicked', () => {
    component.interactive = true;
    fixture.detectChanges();
    const spy = jasmine.createSpy('cardClicked');
    component.cardClicked.subscribe(spy);
    component.onClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should not emit cardClicked when not interactive', () => {
    const spy = jasmine.createSpy('cardClicked');
    component.cardClicked.subscribe(spy);
    component.onClick();
    expect(spy).not.toHaveBeenCalled();
  });
});
