import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IonicModule } from '@ionic/angular';

import { HealthChipComponent } from './health-chip.component';

describe('HealthChipComponent', () => {
  let fixture: ComponentFixture<HealthChipComponent>;
  let component: HealthChipComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthChipComponent, IonicModule.forRoot(), NoopAnimationsModule],
    }).compileComponents();
    fixture = TestBed.createComponent(HealthChipComponent);
    component = fixture.componentInstance;
    component.chipLabel = 'Vegetariano';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectionChange when toggled', () => {
    const spy = jasmine.createSpy('selectionChange');
    component.selectionChange.subscribe(spy);
    component.toggle();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should not emit when disabled', () => {
    const spy = jasmine.createSpy('selectionChange');
    component.selectionChange.subscribe(spy);
    component.disabled = true;
    fixture.detectChanges();
    component.toggle();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should toggle from selected to unselected', () => {
    component.selected = true;
    fixture.detectChanges();
    const spy = jasmine.createSpy('selectionChange');
    component.selectionChange.subscribe(spy);
    component.toggle();
    expect(spy).toHaveBeenCalledWith(false);
  });
});
