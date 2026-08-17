import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { FoundationPageComponent } from './foundation-page.component';

describe('FoundationPageComponent', () => {
  let component: FoundationPageComponent;
  let fixture: ComponentFixture<FoundationPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FoundationPageComponent, IonicModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(FoundationPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display "Fundación técnica configurada"', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Fundación técnica configurada');
  });

  it('should display "Health App"', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Health App');
  });
});
