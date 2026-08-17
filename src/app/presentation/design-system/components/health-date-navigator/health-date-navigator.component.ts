import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonButton, IonDatetime, IonIcon, IonModal } from '@ionic/angular/standalone';

type DateValue = string | string[] | null | undefined;

@Component({
  selector: 'app-health-date-navigator',
  imports: [IonButton, IonDatetime, IonIcon, IonModal],
  templateUrl: './health-date-navigator.component.html',
  styleUrl: './health-date-navigator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthDateNavigatorComponent {
  @Input({ required: true }) value = '';
  @Input() max = '';
  @Input() today = '';
  @Input() disabledNext = false;
  @Output() readonly previous = new EventEmitter<void>();
  @Output() readonly next = new EventEmitter<void>();
  @Output() readonly todaySelected = new EventEmitter<void>();
  @Output() readonly dateSelected = new EventEmitter<string>();

  isCalendarOpen = false;
  private pointerStartX: number | null = null;
  private lastSwipeAt = 0;
  get week(): readonly string[] {
    return this.weekFor(this.value || this.today);
  }

  openCalendar(): void {
    this.isCalendarOpen = true;
  }

  closeCalendar(): void {
    this.isCalendarOpen = false;
  }

  choose(value: DateValue): void {
    if (typeof value !== 'string') return;
    this.dateSelected.emit(value.slice(0, 10));
    this.closeCalendar();
  }

  selectDay(value: string): void {
    if (Date.now() - this.lastSwipeAt < 250) return;
    if (this.isUnavailable(value)) return;
    this.dateSelected.emit(value);
  }

  beginSwipe(event: PointerEvent): void {
    this.pointerStartX = event.clientX;
  }

  finishSwipe(event: PointerEvent): void {
    if (this.pointerStartX === null) return;
    const distance = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(distance) < 48) return;

    const current = new Date(`${this.value}T12:00:00`);
    current.setDate(current.getDate() + (distance < 0 ? 7 : -7));
    const nextValue = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
    if (this.isUnavailable(nextValue)) return;
    this.lastSwipeAt = Date.now();
    this.dateSelected.emit(nextValue);
  }

  isUnavailable(value: string): boolean {
    return Boolean(this.max && value > this.max);
  }

  dayLabel(value: string): string {
    return new Intl.DateTimeFormat('es-CO', { weekday: 'short' })
      .format(new Date(`${value}T12:00:00`))
      .replace('.', '');
  }

  dayNumber(value: string): string {
    return String(new Date(`${value}T12:00:00`).getDate());
  }

  dateLabel(value: string): string {
    if (!value) return 'Seleccionar fecha';
    const formatted = new Intl.DateTimeFormat('es-CO', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: value.slice(0, 4) === this.today.slice(0, 4) ? undefined : 'numeric',
    })
      .format(new Date(`${value}T12:00:00`))
      .replace(/\./g, '');
    return value === this.today ? `Hoy · ${formatted}` : formatted;
  }

  private weekFor(value: string): readonly string[] {
    const selected = new Date(`${value || new Date().toISOString().slice(0, 10)}T12:00:00`);
    const mondayOffset = (selected.getDay() + 6) % 7;
    selected.setDate(selected.getDate() - mondayOffset);
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(selected);
      day.setDate(selected.getDate() + index);
      return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    });
  }
}
