// Generate sample contribution data for the past year
export interface ContributionDay {
  date: Date;
  count: number;
  dateString: string;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  totalContributions: number;
  activeDays: number;
  averagePerDay: number;
  busiestDay: ContributionDay | null;
  currentStreakStart: string | null;
  currentStreakEnd: string | null;
  longestStreakStart: string | null;
  longestStreakEnd: string | null;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDateReadable(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateSampleData(): Map<string, ContributionDay> {
  const data = new Map<string, ContributionDay>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Go back 365 days
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateString = formatDate(date);

    // Use seeded random for reproducible but varied data
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const rand = seededRandom(seed);
    const dayOfWeek = date.getDay();

    let count = 0;

    // Create realistic patterns:
    // - Weekdays more active than weekends
    // - Some burst periods
    // - Some quiet periods
    const monthFactor = Math.sin((date.getMonth() / 12) * Math.PI * 2 + 1) * 0.3 + 0.7;
    const weekdayFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.4 : 1;

    const probability = 0.65 * weekdayFactor * monthFactor;

    if (rand < probability) {
      const intensityRand = seededRandom(seed + 1);
      if (intensityRand < 0.3) {
        count = Math.floor(seededRandom(seed + 2) * 3) + 1; // 1-3
      } else if (intensityRand < 0.6) {
        count = Math.floor(seededRandom(seed + 3) * 5) + 4; // 4-8
      } else if (intensityRand < 0.85) {
        count = Math.floor(seededRandom(seed + 4) * 5) + 9; // 9-13
      } else {
        count = Math.floor(seededRandom(seed + 5) * 10) + 14; // 14-23
      }
    }

    data.set(dateString, { date: new Date(date), count, dateString });
  }

  return data;
}

export function calculateStreaks(data: Map<string, ContributionDay>): StreakInfo {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let currentStreak = 0;
  let longestStreak = 0;
  let totalContributions = 0;
  let activeDays = 0;
  let busiestDay: ContributionDay | null = null;
  let currentStreakStart: Date | null = null;
  let currentStreakEnd: Date | null = null;
  let longestStreakStart: Date | null = null;
  let longestStreakEnd: Date | null = null;

  // Calculate total contributions, active days, and busiest day
  data.forEach((day) => {
    totalContributions += day.count;
    if (day.count > 0) {
      activeDays++;
      if (!busiestDay || day.count > busiestDay.count) {
        busiestDay = day;
      }
    }
  });

  // Calculate current streak (from today going backwards)
  let checkDate = new Date(today);
  let streakActive = true;

  // Check if today has contributions; if not, check yesterday
  const todayStr = formatDate(checkDate);
  const todayData = data.get(todayStr);
  if (!todayData || todayData.count === 0) {
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = formatDate(checkDate);
    const yesterdayData = data.get(yesterdayStr);
    if (!yesterdayData || yesterdayData.count === 0) {
      streakActive = false;
    }
  }

  if (streakActive) {
    currentStreakEnd = new Date(checkDate);
    while (true) {
      const dateStr = formatDate(checkDate);
      const dayData = data.get(dateStr);
      if (dayData && dayData.count > 0) {
        currentStreak++;
        currentStreakStart = new Date(checkDate);
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  let tempStreak = 0;
  let tempStreakStart: Date | null = null;

  const sortedDays = Array.from(data.values()).sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );

  for (let i = 0; i < sortedDays.length; i++) {
    if (sortedDays[i].count > 0) {
      if (tempStreak === 0) {
        tempStreakStart = sortedDays[i].date;
      }
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStreakStart = tempStreakStart;
        longestStreakEnd = sortedDays[i].date;
      }
    } else {
      tempStreak = 0;
      tempStreakStart = null;
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalContributions,
    activeDays,
    averagePerDay: Math.round((totalContributions / 365) * 10) / 10,
    busiestDay,
    currentStreakStart: currentStreakStart ? formatDate(currentStreakStart) : null,
    currentStreakEnd: currentStreakEnd ? formatDate(currentStreakEnd) : null,
    longestStreakStart: longestStreakStart ? formatDate(longestStreakStart) : null,
    longestStreakEnd: longestStreakEnd ? formatDate(longestStreakEnd) : null,
  };
}

export function getIntensityLevel(count: number): number {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 8) return 2;
  if (count <= 13) return 3;
  return 4;
}

export function getCalendarWeeks(data: Map<string, ContributionDay>): ContributionDay[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Find the start date (go back ~365 days, then to the start of that week - Sunday)
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 364);
  // Go back to Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const weeks: ContributionDay[][] = [];
  let currentWeek: ContributionDay[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= today) {
    const dateStr = formatDate(currentDate);
    const dayData = data.get(dateStr);

    currentWeek.push(
      dayData || { date: new Date(currentDate), count: 0, dateString: dateStr }
    );

    if (currentDate.getDay() === 6 || currentDate.getTime() === today.getTime()) {
      weeks.push(currentWeek);
      currentWeek = [];
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  return weeks;
}

export function getMonthLabels(weeks: ContributionDay[][]): { label: string; index: number }[] {
  const months: { label: string; index: number }[] = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;

  weeks.forEach((week, weekIndex) => {
    const firstDay = week[0];
    if (firstDay) {
      const month = firstDay.date.getMonth();
      if (month !== lastMonth) {
        months.push({ label: monthNames[month], index: weekIndex });
        lastMonth = month;
      }
    }
  });

  return months;
}
