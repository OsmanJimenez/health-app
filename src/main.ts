import { bootstrapApplication } from '@angular/platform-browser';

import { registerAppIcons } from './app/app-icons';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

registerAppIcons();

bootstrapApplication(AppComponent, appConfig).catch((err: unknown) => console.error(err));
