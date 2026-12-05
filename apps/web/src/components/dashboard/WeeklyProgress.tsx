
import { useMemo } from "react";
import { useTasks } from "../../hooks/useTasks";

export default function WeeklyProgress() {
  const { data: tasks = [], isLoading, isError } = useTasks();

  const weeklyData = useMemo(() => {
    const now = new Date();

    // Monday is the first day of the week.
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();

    startOfWeek.setDate(
      startOfWeek.getDate() - (day === 0 ? 6 : day - 1),
    );
    startOfWeek.setHours(0, 0, 0, 0);

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);

      return {
        date,
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        completed: 0,
      };
    });

    tasks.forEach((task) => {
      if (!task.completedAt) return;

      const completedDate = new Date(task.completedAt);

      const dayIndex = days.findIndex(
        (item) =>
          item.date.getFullYear() === completedDate.getFullYear() &&
          item.date.getMonth() === completedDate.getMonth() &&
          item.date.getDate() === completedDate.getDate(),
      );

      if (dayIndex !== -1) {
        days[dayIndex].completed += 1;
      }
    });

    const completedThisWeek = days.reduce(
      (total, item) => total + item.completed,
      0,
    );

    // Daily bars use the highest daily completion count as 100%.
    const maxCompleted = Math.max(
      1,
      ...days.map((item) => item.completed),
    );

    return {
      days: days.map((item) => ({
        ...item,
        value:
          item.completed === 0
            ? 0
            : (item.completed / maxCompleted) * 100,
      })),
      completedThisWeek,
    };
  }, [tasks]);

  // A configurable weekly target, not a measured percentage.
  const weeklyGoal = 10;

  const goalProgress = Math.min(
    100,
    Math.round(
      (weeklyData.completedThisWeek / weeklyGoal) * 100,
    ),
  );

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <p className="text-sm text-slate-500">
          Loading weekly progress...
        </p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <p className="text-sm text-red-600">
          Unable to load weekly progress.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">
            Weekly Progress
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Your daily task completion activity
          </p>
        </div>

        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          {weeklyData.completedThisWeek} completed
        </span>
      </div>

      <div className="mt-8 flex h-36 items-end justify-between gap-3">
        {weeklyData.days.map((item) => (
          <div
            key={item.day}
            className="flex h-full flex-1 flex-col items-center justify-end gap-3"
          >
            <div className="flex w-full flex-1 items-end">
              <div
                className={`w-full rounded-t-lg transition-all ${
                  item.completed > 0
                    ? "bg-blue-600"
                    : "bg-blue-100"
                }`}
                style={{ height: `${item.value}%` }}
                title={`${item.completed} completed`}
              />
            </div>

            <span className="text-xs text-slate-400">
              {item.day}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">
              Completed this week
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {weeklyData.completedThisWeek} tasks
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-400">
              Weekly goal
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {goalProgress}%
            </p>
          </div>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${goalProgress}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {weeklyData.completedThisWeek} of {weeklyGoal} weekly tasks completed
        </p>
      </div>
    </section>
  );
}

