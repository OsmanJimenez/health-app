import { LocalDate } from '../../common/types/date-utils';
import { FoodDiaryDay } from '../../diary/entities/food-log';
import { LocalDateProvider } from '../../diary/use-cases/food-log.use-cases';
import { UserId } from '../../user/value-objects/ids';
import {
  NutritionGoalSet,
  NutritionGoalStatus,
  SetNutritionGoalsCommand,
  validateGoalCommand,
} from '../entities/nutrition-goal-set';
import { NutritionGoalsRepository } from '../repositories/nutrition-goals.repository';
import { NutritionGoalComparisonService } from '../services/nutrition-goal-comparison.service';
export class GetCurrentNutritionGoalsUseCase {
  constructor(private readonly repository: NutritionGoalsRepository) {}
  async execute(_user: UserId): Promise<NutritionGoalStatus> {
    void _user;
    const goals = await this.repository.getCurrent();
    return goals ? { status: 'configured', goals } : { status: 'notConfigured' };
  }
}
export class GetNutritionGoalsForDateUseCase {
  constructor(private readonly repository: NutritionGoalsRepository) {}
  execute(_user: UserId, date: LocalDate): Promise<NutritionGoalSet | null> {
    return this.repository.getForDate(date);
  }
}
export class SetNutritionGoalsUseCase {
  constructor(
    private readonly repository: NutritionGoalsRepository,
    private readonly dates: LocalDateProvider,
  ) {}
  execute(_user: UserId, command: SetNutritionGoalsCommand): Promise<NutritionGoalSet> {
    validateGoalCommand(command);
    return this.repository.setCurrent(this.dates.today(), command);
  }
}
export class CompareDiaryWithNutritionGoalsUseCase {
  constructor(private readonly comparison: NutritionGoalComparisonService) {}
  execute(day: FoodDiaryDay, goals: NutritionGoalSet | null) {
    return goals
      ? { status: 'available' as const, comparisons: this.comparison.compare(day, goals) }
      : { status: 'notConfigured' as const, comparisons: [] };
  }
}
