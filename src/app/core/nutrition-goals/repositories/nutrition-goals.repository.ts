import { LocalDate } from '../../common/types/date-utils';
import { NutritionGoalSet, SetNutritionGoalsCommand } from '../entities/nutrition-goal-set';
export abstract class NutritionGoalsRepository {
  abstract getForDate(date: LocalDate): Promise<NutritionGoalSet | null>;
  abstract getCurrent(): Promise<NutritionGoalSet | null>;
  abstract setCurrent(
    effectiveFrom: LocalDate,
    command: SetNutritionGoalsCommand,
  ): Promise<NutritionGoalSet>;
}
