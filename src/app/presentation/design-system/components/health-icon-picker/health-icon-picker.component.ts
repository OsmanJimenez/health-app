import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonButton,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular/standalone';

type IconCategory = 'food' | 'health' | 'objects' | 'nature';

interface IconOption {
  name: string;
  label: string;
  category: IconCategory;
  keywords: string;
}

const iconOptions: readonly IconOption[] = [
  {
    name: 'nutrition-outline',
    label: 'Nutrición',
    category: 'food',
    keywords: 'fruta manzana comida',
  },
  {
    name: 'restaurant-outline',
    label: 'Cubiertos',
    category: 'food',
    keywords: 'comida plato restaurante',
  },
  {
    name: 'fast-food-outline',
    label: 'Comida rápida',
    category: 'food',
    keywords: 'hamburguesa snack',
  },
  { name: 'pizza-outline', label: 'Pizza', category: 'food', keywords: 'comida italiana' },
  { name: 'fish-outline', label: 'Pescado', category: 'food', keywords: 'mar proteína' },
  { name: 'egg-outline', label: 'Huevo', category: 'food', keywords: 'desayuno proteína' },
  { name: 'ice-cream-outline', label: 'Helado', category: 'food', keywords: 'postre dulce' },
  { name: 'cafe-outline', label: 'Café', category: 'food', keywords: 'bebida taza desayuno' },
  { name: 'water-outline', label: 'Bebida', category: 'food', keywords: 'agua hidratación' },
  { name: 'beer-outline', label: 'Cerveza', category: 'food', keywords: 'bebida vaso' },
  { name: 'wine-outline', label: 'Vino', category: 'food', keywords: 'bebida copa' },
  { name: 'basket-outline', label: 'Canasta', category: 'food', keywords: 'mercado alimentos' },
  {
    name: 'fitness-outline',
    label: 'Actividad',
    category: 'health',
    keywords: 'pesas ejercicio gimnasio',
  },
  {
    name: 'bicycle-outline',
    label: 'Bicicleta',
    category: 'health',
    keywords: 'ejercicio deporte',
  },
  { name: 'walk-outline', label: 'Caminar', category: 'health', keywords: 'pasos actividad' },
  { name: 'body-outline', label: 'Cuerpo', category: 'health', keywords: 'persona bienestar' },
  { name: 'pulse-outline', label: 'Pulso', category: 'health', keywords: 'salud corazón' },
  { name: 'medkit-outline', label: 'Botiquín', category: 'health', keywords: 'salud medicina' },
  { name: 'heart-outline', label: 'Corazón', category: 'health', keywords: 'salud favorito' },
  { name: 'shield-outline', label: 'Protección', category: 'health', keywords: 'salud seguridad' },
  { name: 'flame-outline', label: 'Energía', category: 'health', keywords: 'calor calorías' },
  { name: 'cart-outline', label: 'Carrito', category: 'objects', keywords: 'compra mercado' },
  { name: 'bag-handle-outline', label: 'Bolsa', category: 'objects', keywords: 'compra paquete' },
  { name: 'cube-outline', label: 'Paquete', category: 'objects', keywords: 'caja producto' },
  { name: 'storefront-outline', label: 'Tienda', category: 'objects', keywords: 'mercado compra' },
  { name: 'pricetag-outline', label: 'Etiqueta', category: 'objects', keywords: 'marca precio' },
  { name: 'gift-outline', label: 'Regalo', category: 'objects', keywords: 'caja especial' },
  { name: 'star-outline', label: 'Estrella', category: 'objects', keywords: 'favorito destacado' },
  { name: 'diamond-outline', label: 'Premium', category: 'objects', keywords: 'especial gema' },
  { name: 'sparkles-outline', label: 'Nuevo', category: 'objects', keywords: 'brillo especial' },
  { name: 'leaf-outline', label: 'Hoja', category: 'nature', keywords: 'vegetal natural vegano' },
  { name: 'flower-outline', label: 'Flor', category: 'nature', keywords: 'natural planta' },
  { name: 'earth-outline', label: 'Mundo', category: 'nature', keywords: 'global natural' },
  { name: 'sunny-outline', label: 'Sol', category: 'nature', keywords: 'día calor' },
  { name: 'moon-outline', label: 'Luna', category: 'nature', keywords: 'noche cena' },
  { name: 'snow-outline', label: 'Frío', category: 'nature', keywords: 'congelado hielo' },
] as const;

@Component({
  selector: 'app-health-icon-picker',
  imports: [IonButton, IonIcon, IonLabel, IonSearchbar, IonSegment, IonSegmentButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-icon-picker.component.html',
  styleUrl: './health-icon-picker.component.scss',
})
export class HealthIconPickerComponent {
  @Input({ required: true }) value = '';
  @Output() readonly valueChange = new EventEmitter<string>();
  query = '';
  category: IconCategory | 'all' = 'all';

  get filtered(): readonly IconOption[] {
    const term = this.query.trim().toLocaleLowerCase('es');
    return iconOptions.filter(
      (icon) =>
        (this.category === 'all' || icon.category === this.category) &&
        (!term ||
          `${icon.label} ${icon.keywords} ${icon.name}`.toLocaleLowerCase('es').includes(term)),
    );
  }
  key(name: string): string {
    return `ion:${name}`;
  }
  select(name: string): void {
    this.valueChange.emit(this.key(name));
  }
  setQuery(value: string | null | undefined): void {
    this.query = value ?? '';
  }
  setCategory(value: unknown): void {
    if (
      value === 'all' ||
      value === 'food' ||
      value === 'health' ||
      value === 'objects' ||
      value === 'nature'
    )
      this.category = value;
  }
}
