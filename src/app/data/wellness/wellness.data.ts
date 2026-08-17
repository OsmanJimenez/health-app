import { Injectable, inject } from '@angular/core';

import { DailyWellness, MoodValue, WellnessReminder } from '@core/wellness/entities/wellness';
import { WellnessRepository } from '@core/wellness/repositories/wellness.repository';

import { SUPABASE_CLIENT, TypedSupabaseClient } from '../supabase/client/supabase-client';
import { SupabaseErrorMapper } from '../supabase/errors/supabase-error.mapper';

@Injectable()
export class SupabaseWellnessRepository extends WellnessRepository {
  private readonly client: TypedSupabaseClient = inject(SUPABASE_CLIENT);

  async get(date: string) {
    const [daily, reminders] = await Promise.all([
      this.client.from('wellness_daily_logs').select('*').eq('logged_on', date).maybeSingle(),
      this.client.from('wellness_reminders').select('*').order('reminder_time'),
    ]);
    if (daily.error) throw SupabaseErrorMapper.map(daily.error, 'get daily wellness');
    if (reminders.error) throw SupabaseErrorMapper.map(reminders.error, 'list wellness reminders');
    const row = daily.data;
    return {
      day: row
        ? this.mapDay(row)
        : { date, waterMl: 0, waterTargetMl: 2000, mood: null, weightKg: null },
      reminders: reminders.data.map((item) => ({
        id: item.id,
        title: item.title,
        time: item.reminder_time.slice(0, 5),
        active: item.is_active,
      })),
    };
  }

  async listDays(start: string, end: string): Promise<readonly DailyWellness[]> {
    const { data, error } = await this.client
      .from('wellness_daily_logs')
      .select('*')
      .gte('logged_on', start)
      .lte('logged_on', end)
      .order('logged_on');
    if (error) throw SupabaseErrorMapper.map(error, 'list wellness history');
    return data.map((row) => this.mapDay(row));
  }

  async saveDay(day: DailyWellness): Promise<DailyWellness> {
    const userId = await this.userId();
    const { data, error } = await this.client
      .from('wellness_daily_logs')
      .upsert(
        {
          user_id: userId,
          logged_on: day.date,
          water_ml: day.waterMl,
          water_target_ml: day.waterTargetMl,
          mood: day.mood,
          weight_kg: day.weightKg,
        },
        { onConflict: 'user_id,logged_on' },
      )
      .select()
      .single();
    if (error) throw SupabaseErrorMapper.map(error, 'save daily wellness');
    return this.mapDay(data);
  }

  async saveReminder(reminder: WellnessReminder): Promise<WellnessReminder> {
    const userId = await this.userId();
    const { data, error } = await this.client
      .from('wellness_reminders')
      .upsert({
        id: reminder.id,
        user_id: userId,
        title: reminder.title,
        reminder_time: reminder.time,
        is_active: reminder.active,
      })
      .select()
      .single();
    if (error) throw SupabaseErrorMapper.map(error, 'save wellness reminder');
    return {
      id: data.id,
      title: data.title,
      time: data.reminder_time.slice(0, 5),
      active: data.is_active,
    };
  }

  async removeReminder(id: string): Promise<void> {
    const { error } = await this.client.from('wellness_reminders').delete().eq('id', id);
    if (error) throw SupabaseErrorMapper.map(error, 'remove wellness reminder');
  }

  private mapDay(row: {
    logged_on: string;
    water_ml: number;
    water_target_ml: number;
    mood: number | null;
    weight_kg: number | null;
  }): DailyWellness {
    return {
      date: row.logged_on,
      waterMl: row.water_ml,
      waterTargetMl: row.water_target_ml,
      mood: row.mood as MoodValue | null,
      weightKg: row.weight_kg,
    };
  }

  private async userId(): Promise<string> {
    const { data, error } = await this.client.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error('authentication_required');
    return data.user.id;
  }
}
