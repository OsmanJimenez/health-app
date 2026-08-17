import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';

import { HealthPageScaffoldComponent } from '../../design-system/components/health-page-scaffold/health-page-scaffold.component';
import { HealthSubpageHeaderComponent } from '../../design-system/components/health-subpage-header/health-subpage-header.component';
@Component({
  selector: 'app-data-settings-page',
  imports: [IonContent, IonIcon, HealthPageScaffoldComponent, HealthSubpageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './data-settings-page.component.html',
  styleUrl: './data-settings-page.component.scss',
})
export class DataSettingsPageComponent {}
