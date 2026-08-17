import { DailyWellness, WellnessReminder, WellnessSnapshot } from '../entities/wellness';

export abstract class WellnessRepository {
  abstract get(date: string): Promise<WellnessSnapshot>;
  abstract listDays(start: string, end: string): Promise<readonly DailyWellness[]>;
  abstract saveDay(day: DailyWellness): Promise<DailyWellness>;
  abstract saveReminder(reminder: WellnessReminder): Promise<WellnessReminder>;
  abstract removeReminder(id: string): Promise<void>;
}
