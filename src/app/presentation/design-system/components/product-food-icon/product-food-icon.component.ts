import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, Type } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import {
  LucideApple,
  LucideBanana,
  LucideBean,
  LucideBeef,
  LucideBroccoli,
  LucideCandy,
  LucideCarrot,
  LucideCherry,
  LucideCitrus,
  LucideCookingPot,
  LucideCroissant,
  LucideCupSoda,
  LucideDrumstick,
  LucideEgg,
  LucideFish,
  LucideGrape,
  LucideHam,
  LucideIceCreamBowl,
  LucideMilk,
  LucideNut,
  LucidePizza,
  LucidePopcorn,
  LucideSalad,
  LucideSandwich,
  LucideSoup,
  LucideUtensils,
  LucideVegan,
  LucideWheat,
} from '@lucide/angular';

const icons: Readonly<Record<string, Type<unknown>>> = {
  apple: LucideApple,
  banana: LucideBanana,
  bean: LucideBean,
  beef: LucideBeef,
  broccoli: LucideBroccoli,
  candy: LucideCandy,
  carrot: LucideCarrot,
  cherry: LucideCherry,
  citrus: LucideCitrus,
  'cooking-pot': LucideCookingPot,
  croissant: LucideCroissant,
  'cup-soda': LucideCupSoda,
  drumstick: LucideDrumstick,
  egg: LucideEgg,
  fish: LucideFish,
  grape: LucideGrape,
  ham: LucideHam,
  'ice-cream': LucideIceCreamBowl,
  milk: LucideMilk,
  nut: LucideNut,
  pizza: LucidePizza,
  popcorn: LucidePopcorn,
  salad: LucideSalad,
  sandwich: LucideSandwich,
  soup: LucideSoup,
  utensils: LucideUtensils,
  vegan: LucideVegan,
  wheat: LucideWheat,
};
export const PRODUCT_FOOD_ICON_OPTIONS = Object.keys(icons);

@Component({
  selector: 'app-product-food-icon',
  imports: [NgComponentOutlet, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-food-icon.component.html',
  host: {
    '[style.background-color]': 'safeColor',
    '[attr.aria-label]': 'label',
    role: 'img',
  },
  styleUrl: './product-food-icon.component.scss',
})
export class ProductFoodIconComponent {
  @Input() iconKey?: string;
  @Input() colorHex?: string;
  @Input() label = 'Alimento';
  get component(): Type<unknown> {
    return icons[this.iconKey ?? ''] ?? LucideUtensils;
  }
  get ioniconName(): string | null {
    return this.iconKey?.startsWith('ion:') ? this.iconKey.slice(4) : null;
  }
  get safeColor(): string {
    return /^#[0-9A-F]{6}$/.test(this.colorHex ?? '') ? this.colorHex! : '#5F6F52';
  }
}
