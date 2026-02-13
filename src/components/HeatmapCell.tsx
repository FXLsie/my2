import { Tooltip } from './Tooltip';
import { type ContributionDay, getIntensityLevel, formatDateReadable } from '../utils/contributionData';
import { cn } from '../utils/cn';

interface HeatmapCellProps {
  day: ContributionDay;
  isSelected: boolean;
  onClick: (day: ContributionDay) => void;
}

const intensityClasses: Record<number, string> = {
  0: 'bg-gray-100 dark:bg-gray-800',
  1: 'bg-emerald-200 dark:bg-emerald-900',
  2: 'bg-emerald-400 dark:bg-emerald-700',
  3: 'bg-emerald-500 dark:bg-emerald-500',
  4: 'bg-emerald-700 dark:bg-emerald-400',
};

export function HeatmapCell({ day, isSelected, onClick }: HeatmapCellProps) {
  const level = getIntensityLevel(day.count);

  const tooltipContent = (
    <div>
      <span className="font-semibold">
        {day.count === 0 ? 'No contributions' : `${day.count} contribution${day.count !== 1 ? 's' : ''}`}
      </span>
      <span className="text-gray-300 ml-1">on {formatDateReadable(day.date)}</span>
    </div>
  );

  return (
    <Tooltip content={tooltipContent}>
      <button
        onClick={() => onClick(day)}
        className={cn(
          'w-[13px] h-[13px] rounded-[3px] border transition-all duration-150 cursor-pointer',
          intensityClasses[level],
          isSelected
            ? 'border-gray-900 dark:border-white ring-1 ring-gray-900 dark:ring-white scale-125'
            : 'border-gray-200/50 dark:border-gray-700/50 hover:border-gray-400 dark:hover:border-gray-500 hover:scale-110'
        )}
        aria-label={`${day.count} contributions on ${formatDateReadable(day.date)}`}
      />
    </Tooltip>
  );
}
