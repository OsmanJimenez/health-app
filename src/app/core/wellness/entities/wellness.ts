export type MoodValue = 1 | 2 | 3 | 4 | 5;

export interface DailyWellness {
  readonly date: string;
  readonly waterMl: number;
  readonly waterTargetMl: number;
  readonly mood: MoodValue | null;
  readonly weightKg: number | null;
}

export interface WellnessReminder {
  readonly id: string;
  readonly title: string;
  readonly time: string;
  readonly active: boolean;
}

export interface WellnessSnapshot {
  readonly day: DailyWellness;
  readonly reminders: readonly WellnessReminder[];
}
