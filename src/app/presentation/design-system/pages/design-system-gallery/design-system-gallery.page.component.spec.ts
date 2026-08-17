import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { IonicModule } from '@ionic/angular';

import { ThemeService } from '../../theme/theme.service';

import { DesignSystemGalleryPageComponent } from './design-system-gallery.page.component';

describe('DesignSystemGalleryPageComponent', () => {
  let fixture: ComponentFixture<DesignSystemGalleryPageComponent>;
  let component: DesignSystemGalleryPageComponent;
  let themeServiceSpy: jasmine.SpyObj<ThemeService>;

  beforeEach(async () => {
    themeServiceSpy = jasmine.createSpyObj<ThemeService>('ThemeService', ['setPreference']);

    await TestBed.configureTestingModule({
      imports: [DesignSystemGalleryPageComponent, IonicModule.forRoot(), NoopAnimationsModule],
      providers: [{ provide: ThemeService, useValue: themeServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(DesignSystemGalleryPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the theme selector section', () => {
    const el = fixture.nativeElement as HTMLElement;
    const section = el.querySelector('[aria-label="Selector de tema"]');
    expect(section).toBeTruthy();
  });

  it('should call setPreference when theme button is clicked', () => {
    component.setTheme('dark');
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(themeServiceSpy.setPreference).toHaveBeenCalledWith('dark');
  });

  it('should render button components', () => {
    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll('app-health-button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('should render card components', () => {
    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('app-health-card');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('should render progress components', () => {
    const el = fixture.nativeElement as HTMLElement;
    const progress = el.querySelectorAll('app-health-progress');
    expect(progress.length).toBeGreaterThan(0);
  });

  it('should render state components', () => {
    const el = fixture.nativeElement as HTMLElement;
    const states = el.querySelectorAll('app-health-state');
    expect(states.length).toBeGreaterThan(0);
  });

  it('should expose spacing tokens', () => {
    expect(component.spacingTokens.length).toBe(8);
  });

  it('should expose shape tokens', () => {
    expect(component.shapeTokens.length).toBe(7);
  });
});
