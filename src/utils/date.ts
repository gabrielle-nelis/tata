import { format, differenceInCalendarDays, parseISO, startOfDay } from 'date-fns';

export function todayKey(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function nowISO(): string {
  return new Date().toISOString();
}

/**
 * Determines if a rotating habit is active today.
 * Returns { active: true, dayLabel: "Day 3 of 3" } or { active: false, dayLabel: "In 2 days" }
 */
export function isRotatingHabitActiveToday(
  lastDoneDate: string | null,
  rotationDays: number,
): { active: boolean; dayLabel: string } {
  if (!lastDoneDate) {
    // Never done — active today (first time)
    return { active: true, dayLabel: `Day ${rotationDays} of ${rotationDays}` };
  }

  const last = startOfDay(parseISO(lastDoneDate));
  const today = startOfDay(new Date());
  const daysSince = differenceInCalendarDays(today, last);

  if (daysSince >= rotationDays) {
    return { active: true, dayLabel: `Day ${rotationDays} of ${rotationDays}` };
  }

  const daysUntil = rotationDays - daysSince;
  return { active: false, dayLabel: `In ${daysUntil} day${daysUntil !== 1 ? 's' : ''}` };
}

/**
 * Calculate streak: consecutive days with at least one completion, ending today or yesterday.
 */
export function calculateStreak(completionDates: string[]): number {
  if (completionDates.length === 0) return 0;

  const uniqueDates = [...new Set(completionDates)].sort().reverse();
  const today = todayKey();
  const yesterday = format(
    new Date(Date.now() - 86400000),
    'yyyy-MM-dd',
  );

  // Streak must start from today or yesterday
  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = parseISO(uniqueDates[i - 1]);
    const curr = parseISO(uniqueDates[i]);
    const diff = differenceInCalendarDays(prev, curr);
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
