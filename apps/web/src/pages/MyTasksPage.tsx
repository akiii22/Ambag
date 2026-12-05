
import {
  useTasks,
  useUpdateTask,
  useDeleteTask,
} from "../hooks/useTasks";

import { useState } from "react";
import { Plus, X, Trash2, Search } from "lucide-react";
import CreateTaskForm from "../components/tasks/CreateTaskForm";

import type { TaskStatus } from "../types/task.types";

const statusStyles = {
  todo: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

const filters: {
  value: "all" | TaskStatus;
  label: string;
}[] = [
  { value: "all", label: "All tasks" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export default function MyTasksPage() {
  const {
    data: tasks,
    isLoading,
    isError,
    error,
  } = useTasks();

  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<
    "all" | TaskStatus
  >("all");

  const [searchQuery, setSearchQuery] = useState("");

  // Calculate task counts using the complete task list.
  const filterCounts = {
    all: tasks?.length ?? 0,
    todo:
      tasks?.filter((task) => task.status === "todo").length ?? 0,
    in_progress:
      tasks?.filter((task) => task.status === "in_progress").length ?? 0,
    completed:
      tasks?.filter((task) => task.status === "completed").length ?? 0,
  };

  // Apply search and status filters.
  const query = searchQuery.trim().toLowerCase();

  const filteredTasks = (tasks ?? []).filter((task) => {
    const matchesStatus =
      activeFilter === "all" || task.status === activeFilter;

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description ?? "").toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setActiveFilter("all");
  };

  return (
    <main className="p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and organize your academic tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create task
        </button>
      </div>

      <section className="mt-8">
        {/* Loading state */}
        {isLoading && (
          <p className="text-sm text-slate-500">
            Loading your tasks...
          </p>
        )}

        {/* Error state */}
        {isError && (
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Unable to load your tasks."}
          </p>
        )}

        {!isLoading && !isError && (
          <>
            {/* Search and filters */}
            {(tasks?.length ?? 0) > 0 && (
              <div className="mb-6 space-y-4">
                {/* Search input */}
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search tasks by title or description..."
                    aria-label="Search tasks"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Status filter buttons */}
                <div className="flex flex-wrap gap-2">
                  {filters.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setActiveFilter(filter.value)}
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
            )}

            {/* No tasks state */}
            {tasks?.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                <h2 className="font-semibold text-slate-800">
                  No tasks yet
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Your tasks will appear here once you create them.
                </p>

                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Plus size={16} />
                  Create your first task
                </button>
              </div>
            )}

            {/* Task list */}
            {filteredTasks.length > 0 && (
              <div className="grid gap-4">
                {filteredTasks.map((task) => (
                  <article
                    key={task.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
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
                          {/* Status selector */}
                          <select
                            value={task.status}
                            onChange={(event) => {
                              updateTask.mutate({
                                taskId: task.id,
                                input: {
                                  status: event.target.value as TaskStatus,
                                },
                              });
                            }}
                            className={`rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none ${statusStyles[task.status]}`}
                            aria-label={`Change status of ${task.title}`}
                          >
                            <option value="todo">To do</option>
                            <option value="in_progress">In progress</option>
                            <option value="completed">Completed</option>
                          </select>

                          {/* Priority label */}
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
                          >
                            {task.priority} priority
                          </span>
                        </div>
                      </div>

                      {/* Due date and delete button */}
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <span className="shrink-0 text-sm text-slate-500">
                          {task.dueDate
                            ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                            : "No due date"}
                        </span>

                        <button
                          type="button"
                          onClick={() => setTaskToDelete(task.id)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* No matching results */}
            {tasks &&
              tasks.length > 0 &&
              filteredTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                  <Search
                    size={28}
                    className="mx-auto text-slate-400"
                  />

                  <h2 className="mt-3 font-semibold text-slate-800">
                    No matching tasks
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another search term or select a different filter.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear filters
                  </button>
                </div>
              )}
          </>
        )}
      </section>

      {/* Create task modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Create a task
              </h2>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <CreateTaskForm
              onSuccess={() => setIsCreateModalOpen(false)}
              onCancel={() => setIsCreateModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-task-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-red-100 p-3 text-red-600">
                <Trash2 size={22} />
              </div>

              <h2
                id="delete-task-title"
                className="text-lg font-bold text-slate-900"
              >
                Delete this task?
              </h2>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              This action cannot be undone. Are you sure you want to
              permanently delete this task?
            </p>

            {deleteTask.isError && (
              <p className="mt-3 text-sm text-red-600">
                {deleteTask.error instanceof Error
                  ? deleteTask.error.message
                  : "Unable to delete task. Please try again."}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleteTask.isPending}
                onClick={() => setTaskToDelete(null)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleteTask.isPending}
                onClick={async () => {
                  try {
                    await deleteTask.mutateAsync(taskToDelete);
                    setTaskToDelete(null);
                  } catch {
                    // Keep the dialog open so the user can see the error.
                  }
                }}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteTask.isPending ? "Deleting..." : "Delete task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

