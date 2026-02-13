import { HeatmapCalendar } from './components/HeatmapCalendar';

export function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <HeatmapCalendar />
        <footer className="mt-8 text-center text-xs text-gray-400 dark:text-gray-600 pb-4">
          Contribution Heatmap Calendar • Generated with sample data
        </footer>
      </div>
    </div>
  );
}
