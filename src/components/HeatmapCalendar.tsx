import { useState, useMemo } from 'react';
import { HeatmapCell } from './HeatmapCell';
import {
  type ContributionDay,
  generateSampleData,
  calculateStreaks,
  getCalendarWeeks,
  getMonthLabels,
  getIntensityLevel,
  formatDateReadable,
} from '../utils/contributionData';
import { cn } from '../utils/cn';

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function HeatmapCalendar() {
  const data = useMemo(() => generateSampleData(), []);
  const streaks = useMemo(() => calculateStreaks(data), [data]);
  const weeks = useMemo(() => getCalendarWeeks(data), [data]);
  const monthLabels = useMemo(() => getMonthLabels(weeks), [weeks]);
  const [selectedDay, setSelectedDay] = useState<ContributionDay | null>(null);

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-7 h-7 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Contribution Activity
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {streaks.totalContributions.toLocaleString()} contributions in the last year
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard
          icon="🔥"
          label="Current Streak"
          value={`${streaks.currentStreak} day${streaks.currentStreak !== 1 ? 's' : ''}`}
          detail={streaks.currentStreakStart && streaks.currentStreakEnd
            ? `${streaks.currentStreakStart} → ${streaks.currentStreakEnd}`
            : 'No active streak'
          }
          color="text-orange-500"
        />
        <StatCard
          icon="🏆"
          label="Longest Streak"
          value={`${streaks.longestStreak} day${streaks.longestStreak !== 1 ? 's' : ''}`}
          detail={streaks.longestStreakStart && streaks.longestStreakEnd
            ? `${streaks.longestStreakStart} → ${streaks.longestStreakEnd}`
            : 'N/A'
          }
          color="text-yellow-500"
        />
        <StatCard
          icon="📊"
          label="Daily Average"
          value={`${streaks.averagePerDay}`}
          detail={`${streaks.activeDays} active days out of 365`}
          color="text-blue-500"
        />
        <StatCard
          icon="⚡"
          label="Busiest Day"
          value={streaks.busiestDay ? `${streaks.busiestDay.count} contributions` : 'N/A'}
          detail={streaks.busiestDay ? formatDateReadable(streaks.busiestDay.date) : 'N/A'}
          color="text-purple-500"
        />
      </div>

      {/* Calendar Heatmap */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col min-w-fit">
            {/* Month labels */}
            <div className="flex ml-[36px] mb-1">
              {monthLabels.map((month, idx) => {
                const nextMonth = monthLabels[idx + 1];
                const span = nextMonth ? nextMonth.index - month.index : weeks.length - month.index;
                return (
                  <div
                    key={`${month.label}-${month.index}`}
                    className="text-xs text-gray-500 dark:text-gray-400"
                    style={{ width: `${span * 16}px` }}
                  >
                    {span >= 2 ? month.label : ''}
                  </div>
                );
              })}
            </div>

            {/* Day labels + Grid */}
            <div className="flex">
              {/* Day labels */}
              <div className="flex flex-col mr-1 gap-[3px]">
                {DAY_LABELS.map((label, i) => (
                  <div
                    key={i}
                    className="h-[13px] text-[10px] leading-[13px] text-gray-400 dark:text-gray-500 text-right pr-1 w-[32px]"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Grid */}
              <div className="flex gap-[3px]">
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }, (_, dayIndex) => {
                      const day = week.find((d) => d.date.getDay() === dayIndex);
                      if (!day) {
                        return <div key={dayIndex} className="w-[13px] h-[13px]" />;
                      }
                      return (
                        <HeatmapCell
                          key={day.dateString}
                          day={day}
                          isSelected={selectedDay?.dateString === day.dateString}
                          onClick={setSelectedDay}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between mt-4">
              <div className="text-xs text-gray-400 dark:text-gray-500">
                Click a cell to see details
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">Less</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={cn(
                      'w-[13px] h-[13px] rounded-[3px] border',
                      level === 0
                        ? 'bg-gray-100 dark:bg-gray-800 border-gray-200/50 dark:border-gray-700/50'
                        : level === 1
                        ? 'bg-emerald-200 dark:bg-emerald-900 border-gray-200/50 dark:border-gray-700/50'
                        : level === 2
                        ? 'bg-emerald-400 dark:bg-emerald-700 border-gray-200/50 dark:border-gray-700/50'
                        : level === 3
                        ? 'bg-emerald-500 dark:bg-emerald-500 border-gray-200/50 dark:border-gray-700/50'
                        : 'bg-emerald-700 dark:bg-emerald-400 border-gray-200/50 dark:border-gray-700/50'
                    )}
                  />
                ))}
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">More</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected day detail */}
      {selectedDay && (
        <div className="mt-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm animate-fade-in">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold text-white shrink-0',
                getIntensityLevel(selectedDay.count) === 0
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  : getIntensityLevel(selectedDay.count) === 1
                  ? 'bg-emerald-200 text-emerald-800'
                  : getIntensityLevel(selectedDay.count) === 2
                  ? 'bg-emerald-400'
                  : getIntensityLevel(selectedDay.count) === 3
                  ? 'bg-emerald-500'
                  : 'bg-emerald-700'
              )}
            >
              {selectedDay.count}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {formatDateReadable(selectedDay.date)}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {selectedDay.count === 0
                  ? 'No contributions on this day'
                  : `${selectedDay.count} contribution${selectedDay.count !== 1 ? 's' : ''} on this day`}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  Intensity Level {getIntensityLevel(selectedDay.count)}/4
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][selectedDay.date.getDay()]}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Monthly breakdown */}
      <MonthlyBreakdown data={data} />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  detail: string;
  color: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</span>
      </div>
      <div className={cn('text-xl font-bold', color)}>{value}</div>
      <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 truncate">{detail}</div>
    </div>
  );
}

function MonthlyBreakdown({ data }: { data: Map<string, ContributionDay> }) {
  const monthlyData = useMemo(() => {
    const months: { name: string; total: number; days: number; max: number }[] = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 364);

    // Group by month
    const monthMap = new Map<string, { total: number; days: number; max: number }>();

    data.forEach((day) => {
      if (day.date < startDate) return;
      const key = `${day.date.getFullYear()}-${day.date.getMonth()}`;
      const existing = monthMap.get(key) || { total: 0, days: 0, max: 0 };
      existing.total += day.count;
      if (day.count > 0) existing.days++;
      if (day.count > existing.max) existing.max = day.count;
      monthMap.set(key, existing);
    });

    // Convert to sorted array
    const sortedKeys = Array.from(monthMap.keys()).sort();
    sortedKeys.forEach((key) => {
      const [, monthIdx] = key.split('-');
      const stats = monthMap.get(key)!;
      months.push({
        name: monthNames[parseInt(monthIdx)],
        ...stats,
      });
    });

    return months;
  }, [data]);

  const maxTotal = Math.max(...monthlyData.map((m) => m.total), 1);

  return (
    <div className="mt-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Monthly Breakdown
      </h2>
      <div className="flex items-end gap-2 h-32">
        {monthlyData.map((month, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
              {month.total}
            </span>
            <div
              className="w-full rounded-t-md bg-emerald-400 dark:bg-emerald-500 transition-all duration-300 min-h-[4px]"
              style={{ height: `${(month.total / maxTotal) * 100}%` }}
            />
            <span className="text-[10px] text-gray-400 dark:text-gray-500">{month.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
