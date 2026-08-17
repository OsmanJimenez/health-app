import { Injectable, computed, inject, signal } from '@angular/core';

import { DailyWellness, MoodValue, WellnessReminder } from '@core/wellness/entities/wellness';
import {
  GetWellnessUseCase,
  RemoveWellnessReminderUseCase,
  SaveDailyWellnessUseCase,
  SaveWellnessReminderUseCase,
} from '@core/wellness/use-cases/wellness.use-cases';

export { MoodValue, WellnessReminder };

const emptyDay = (date: string): DailyWellness => ({
  date,
  waterMl: 0,
  waterTargetMl: 2000,
  mood: null,
  weightKg: null,
});

@Injectable({ providedIn: 'root' })
export class WellnessStore {
  private readonly getWellness = inject(GetWellnessUseCase);
  private readonly saveDaily = inject(SaveDailyWellnessUseCase);
  private readonly saveReminder = inject(SaveWellnessReminderUseCase);
  private readonly deleteReminder = inject(RemoveWellnessReminderUseCase);
  private readonly date = signal(this.local(new Date()));
  private readonly currentDay = signal<DailyWellness>(emptyDay(this.date()));
  readonly reminders = signal<readonly WellnessReminder[]>([]);
  readonly status = signal<'idle' | 'loading' | 'ready' | 'saving' | 'error'>('idle');
  readonly error = signal<string | null>(null);
  readonly selectedDate = computed(() => this.date());
  readonly day = computed(() => this.currentDay());
  readonly waterProgress = computed(() =>
    Math.min(100, (this.day().waterMl / this.day().waterTargetMl) * 100),
  );

  async initialize(date?: string): Promise<void> {
    this.date.set(date ?? this.local(new Date()));
    this.status.set('loading');
    this.error.set(null);
    try {
      const result = await this.getWellness.execute(this.date());
      this.currentDay.set(result.day);
      this.reminders.set(result.reminders);
      this.status.set('ready');
    } catch {
      this.currentDay.set(emptyDay(this.date()));
      this.reminders.set([]);
      this.status.set('error');
      this.error.set('No pudimos cargar tus datos de bienestar.');
    }
  }

  async selectDate(date: string): Promise<void> {
    await this.initialize(date);
  }
  addWater(amountMl: number): void {
    if (amountMl > 0 && amountMl <= 5000)
      void this.updateDay({ waterMl: Math.min(10000, this.day().waterMl + amountMl) });
  }
  removeWater(amountMl = 250): void {
    void this.updateDay({ waterMl: Math.max(0, this.day().waterMl - amountMl) });
  }
  setWaterTarget(value: number): void {
    if (value >= 500 && value <= 10000) void this.updateDay({ waterTargetMl: value });
  }
  setMood(value: MoodValue): void {
    void this.updateDay({ mood: value });
  }
  setWeight(value: number): void {
    if (value >= 20 && value <= 500) void this.updateDay({ weightKg: value });
  }

  async addReminder(title: string, time: string): Promise<void> {
    const clean = title.trim();
    if (!clean || !/^\d{2}:\d{2}$/.test(time)) return;
    const reminder = { id: crypto.randomUUID(), title: clean, time, active: true };
    await this.persistReminder(reminder);
  }
  async toggleReminder(id: string): Promise<void> {
    const current = this.reminders().find((item) => item.id === id);
    if (current) await this.persistReminder({ ...current, active: !current.active });
  }
  async removeReminder(id: string): Promise<void> {
    const previous = this.reminders();
    this.reminders.set(previous.filter((item) => item.id !== id));
    this.status.set('saving');
    this.error.set(null);
    try {
      await this.deleteReminder.execute(id);
      this.status.set('ready');
    } catch {
      this.reminders.set(previous);
      this.failSave();
    }
  }

  private async updateDay(value: Partial<DailyWellness>): Promise<void> {
    const previous = this.day();
    const next = { ...previous, ...value, date: this.date() };
    this.currentDay.set(next);
    this.status.set('saving');
    this.error.set(null);
    try {
      this.currentDay.set(await this.saveDaily.execute(next));
      this.status.set('ready');
    } catch {
      this.currentDay.set(previous);
      this.failSave();
    }
  }
  private async persistReminder(reminder: WellnessReminder): Promise<void> {
    const previous = this.reminders();
    const next = previous.some((item) => item.id === reminder.id)
      ? previous.map((item) => (item.id === reminder.id ? reminder : item))
      : [...previous, reminder];
    this.reminders.set(next);
    this.status.set('saving');
    this.error.set(null);
    try {
      const saved = await this.saveReminder.execute(reminder);
      this.reminders.update((items) => items.map((item) => (item.id === saved.id ? saved : item)));
      this.status.set('ready');
    } catch {
      this.reminders.set(previous);
      this.failSave();
    }
  }
  private failSave(): void {
    this.status.set('error');
    this.error.set('No pudimos guardar el cambio. Inténtalo nuevamente.');
  }
  private local(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
