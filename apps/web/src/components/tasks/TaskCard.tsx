
import { Trash2, Pencil, BookOpen } from "lucide-react";
import type { Task, TaskStatus } from "../../types/task.types";

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

const statusStyles: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

export default function TaskCard({
  task,
  onStatusChange,
  onDelete,
  onEdit,
}: TaskCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-slate-900">
            {task.title}
          </h2>

          {task.description && (
            <p className="mt-2 text-sm text-slate-500">
              {task.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={task.status}
              onChange={(event) =>
                onStatusChange(
                  task.id,
                  event.target.value as TaskStatus,
                )
              }
              className={`rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none ${statusStyles[task.status]}`}
              aria-label={`Change status of ${task.title}`}
            >
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
            >
              {task.priority} priority
            </span>
          </div>

          {/* Subject */}
          <div className="mt-3">
            {task.subject ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700">
                <BookOpen size={14} />
                {task.subject.name}
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                No subject assigned
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="shrink-0 text-sm text-slate-500">
            {task.dueDate
              ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
              : "No due date"}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
              aria-label={`Edit ${task.title}`}
              title="Edit task"
            >
              <Pencil size={18} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              aria-label={`Delete ${task.title}`}
              title="Delete task"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
