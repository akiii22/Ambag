
import { X, BookOpen, Plus, CalendarDays } from "lucide-react";

import { useTasks } from "../../hooks/useTasks";
import type { Subject } from "../../types/subject.types";
import type { Task, TaskStatus } from "../../types/task.types";

interface SubjectPreviewModalProps {
  subject: Subject;
  onClose: () => void;
  onAddTask: () => void;
}

const statusStyles: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

function formatDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function SubjectTaskItem({ task }: { task: Task }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="font-medium text-slate-800">
          {task.title}
        </h3>

        {task.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
          <CalendarDays size={14} />
          {formatDate(task.dueDate)}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
          {task.priority}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
        >
          {task.status.replace("_", " ")}
        </span>
      </div>
    </div>
  );
}

export default function SubjectPreviewModal({
  subject,
  onClose,
  onAddTask,
}: SubjectPreviewModalProps) {
  const {
    data: allTasks = [],
    isLoading,
    isError,
  } = useTasks();

  const tasks = allTasks.filter(
    (task) => task.subjectId === subject.id,
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const remainingTasks = tasks.length - completedTasks;

  const progress =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-preview-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BookOpen size={24} />
            </div>

            <div>
              <h2
                id="subject-preview-title"
                className="text-xl font-bold text-slate-900"
              >
                {subject.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Subject overview
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close subject preview"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              About this subject
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {subject.description || "No description provided."}
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-2xl font-bold text-slate-900">
                {isLoading ? "—" : tasks.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Total tasks
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-2xl font-bold text-emerald-700">
                {isLoading ? "—" : completedTasks}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Completed
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-2xl font-bold text-blue-700">
                {isLoading ? "—" : remainingTasks}
              </p>
              <p className="mt-1 text-xs text-blue-700">
                Remaining
              </p>
            </div>
          </div>

          {/* Progress */}
          {!isLoading && !isError && (
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Subject progress
                </span>
                <span className="font-semibold text-blue-600">
                  {progress}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Tasks */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">
                Subject tasks
              </h3>

              <button
                type="button"
                onClick={onAddTask}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
              >
                <Plus size={15} />
                Add task
              </button>
            </div>

            {isLoading && (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading subject tasks...
              </p>
            )}

            {isError && (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                Unable to load tasks. Please try again.
              </p>
            )}

            {!isLoading && !isError && tasks.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
                <BookOpen
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 font-medium text-slate-700">
                  No tasks for this subject yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Add a task to start tracking your progress.
                </p>
              </div>
            )}

            {!isLoading && !isError && tasks.length > 0 && (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <SubjectTaskItem key={task.id} task={task} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
