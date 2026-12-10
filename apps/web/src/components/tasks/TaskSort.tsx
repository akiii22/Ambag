
import { ArrowDownUp } from "lucide-react";

export type TaskSortField = "dueDate" | "priority" | "createdAt" | "title";
export type SortDirection = "ascending" | "descending";

interface TaskSortProps {
  sortBy: TaskSortField;
  sortDirection: SortDirection;
  onSortChange: (value: TaskSortField) => void;
  onDirectionChange: (value: SortDirection) => void;
}

export default function TaskSort({
  sortBy,
  sortDirection,
  onSortChange,
  onDirectionChange,
}: TaskSortProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
      <div className="flex items-center gap-2">
        <ArrowDownUp size={18} className="text-slate-500" />

        <label
          htmlFor="task-sort"
          className="text-sm font-medium text-slate-600"
        >
          Sort by
        </label>

        <select
          id="task-sort"
          value={sortBy}
          onChange={(event) =>
            onSortChange(event.target.value as TaskSortField)
          }
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
          <option value="createdAt">Date created</option>
          <option value="title">Title</option>
        </select>
      </div>

      <select
        aria-label="Sort direction"
        value={sortDirection}
        onChange={(event) =>
          onDirectionChange(event.target.value as SortDirection)
        }
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
      >
        <option value="ascending">Ascending</option>
        <option value="descending">Descending</option>
      </select>
    </div>
  );
}
