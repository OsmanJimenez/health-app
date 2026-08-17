import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

import { FoodDiaryEntryViewModel } from '../models/food-diary.view-models';

@Component({
  selector: 'app-food-diary-entry-card',
  imports: [IonButton, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './food-diary-entry-card.component.html',
  styleUrl: './food-diary-entry-card.component.scss',
})
export class FoodDiaryEntryCardComponent {
  @Input({ required: true }) entry!: FoodDiaryEntryViewModel;
  @Output() readonly edit = new EventEmitter<string>();
  @Output() readonly remove = new EventEmitter<string>();
}
