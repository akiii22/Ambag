
import { Search } from "lucide-react";
import type {
  TaskStatus,
  TaskPriority,
} from "../../types/task.types";

interface TaskFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;

  activeFilter: "all" | TaskStatus;
  onStatusChange: (value: "all" | TaskStatus) => void;

  activePriority: "all" | TaskPriority;
  onPriorityChange: (value: "all" | TaskPriority) => void;

  filterCounts: {
    all: number;
    todo: number;
    in_progress: number;
    completed: number;
  };
}

const filters: {
  value: "all" | TaskStatus;
  label: string;
}[] = [
  { value: "all", label: "All tasks" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export default function TaskFilters({
  searchQuery,
  onSearchChange,
  activeFilter,
  onStatusChange,
  activePriority,
  onPriorityChange,
  filterCounts,
}: TaskFiltersProps) {
  return (
    <div className="mb-6 space-y-4">
      {/* Search and priority filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={activePriority}
          onChange={(event) =>
            onPriorityChange(
              event.target.value as "all" | TaskPriority
            )
          }
          aria-label="Filter by priority"
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-48"
        >
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => onStatusChange(filter.value)}
            aria-pressed={activeFilter === filter.value}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeFilter === filter.value
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {filter.label}

            <span className="ml-2 opacity-75">
              {filterCounts[filter.value]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
