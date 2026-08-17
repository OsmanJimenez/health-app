import { DailyWellness, WellnessReminder } from '../entities/wellness';
import { WellnessRepository } from '../repositories/wellness.repository';

export class GetWellnessUseCase {
  constructor(private readonly repository: WellnessRepository) {}
  execute(date: string) {
    return this.repository.get(date);
  }
}

export class GetWellnessHistoryUseCase {
  constructor(private readonly repository: WellnessRepository) {}
  execute(start: string, end: string) {
    return this.repository.listDays(start, end);
  }
}

export class SaveDailyWellnessUseCase {
  constructor(private readonly repository: WellnessRepository) {}
  execute(day: DailyWellness) {
    return this.repository.saveDay(day);
  }
}

export class SaveWellnessReminderUseCase {
  constructor(private readonly repository: WellnessRepository) {}
  execute(reminder: WellnessReminder) {
    return this.repository.saveReminder(reminder);
  }
}

export class RemoveWellnessReminderUseCase {
  constructor(private readonly repository: WellnessRepository) {}
  execute(id: string) {
    return this.repository.removeReminder(id);
  }
}
