
import { ArrowRight, Clock3 } from "lucide-react";
import { useTasks } from "../../hooks/useTasks";
import { useNavigate } from "react-router-dom";

const priorityStyles = {
  low: "bg-emerald-50 text-emerald-700",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-rose-50 text-rose-700",
};

const statusLabels = {
  todo: "To do",
  in_progress: "In progress",
  completed: "Completed",
};

function formatDueDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(date).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function UpcomingTasks() {
  const { data: tasks = [], isLoading, isError } = useTasks();
  const navigate = useNavigate();

  const upcomingTasks = [...tasks]
    .filter((task) => task.status !== "completed")
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return (
        new Date(a.dueDate).getTime() -
        new Date(b.dueDate).getTime()
      );
    })
    .slice(0, 5);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Upcoming Tasks
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Stay on top of your deadlines
          </p>
        </div>

        <button
          onClick={() => navigate("/tasks")}
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          View all <ArrowRight size={15} />
        </button>
      </div>

      {isLoading && (
        <p className="text-sm text-slate-500">
          Loading upcoming tasks...
        </p>
      )}

      {isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          Unable to load upcoming tasks.
        </p>
      )}

      {!isLoading && !isError && upcomingTasks.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <p className="font-medium text-slate-700">
            You're all caught up!
          </p>
          <p className="mt-2 text-xs text-slate-400">
            No unfinished tasks to display.
          </p>
        </div>
      )}

      {!isLoading && !isError && upcomingTasks.length > 0 && (
        <div className="space-y-5">
          {upcomingTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-start gap-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
            >
              <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {task.title}
                  </h3>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${priorityStyles[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  {task.subject?.name ?? "Personal task"}
                  {" · "}
                  {statusLabels[task.status]}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 size={14} />
                  {formatDueDate(task.dueDate)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
