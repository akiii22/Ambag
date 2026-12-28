
import { useState } from "react";
import { Plus, X, Trash2 } from "lucide-react";

import {
  useTasks,
  useUpdateTask,
  useDeleteTask,
} from "../hooks/useTasks";

import { useSubjects } from "../hooks/useSubjects";

import CreateTaskForm from "../components/tasks/CreateTaskForm";
import TaskFilters from "../components/tasks/TasksFilters";
import TaskCard from "../components/tasks/TaskCard";
import EditTaskForm from "../components/tasks/EditTaskForm";
import TaskSort from "../components/tasks/TaskSort";

import type {
  Task,
  TaskStatus,
  TaskPriority,
} from "../types/task.types";

import type {
  TaskSortField,
  SortDirection,
} from "../components/tasks/TaskSort";

export default function MyTasksPage() {
  const {
    data: tasks,
    isLoading,
    isError,
    error,
  } = useTasks();

  const {
    data: subjects = [],
    isLoading: isSubjectsLoading,
    isError: isSubjectsError,
  } = useSubjects();

  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<
    "all" | TaskStatus
  >("all");

  const [activePriority, setActivePriority] = useState<
    "all" | TaskPriority
  >("all");

  const [activeSubject, setActiveSubject] = useState("all");

  const [searchQuery, setSearchQuery] = useState("");
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const [sortBy, setSortBy] = useState<TaskSortField>("dueDate");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("ascending");

  // Calculate task counts using the complete task list.
  const filterCounts = {
    all: tasks?.length ?? 0,
    todo: tasks?.filter((task) => task.status === "todo").length ?? 0,
    in_progress:
      tasks?.filter((task) => task.status === "in_progress").length ?? 0,
    completed:
      tasks?.filter((task) => task.status === "completed").length ?? 0,
  };

  const priorityOrder = {
    high: 3,
    medium: 2,
    low: 1,
  };

  // Apply search, status, priority, and subject filters.
  const query = searchQuery.trim().toLowerCase();

  const filteredTasks = (tasks ?? []).filter((task) => {
    const matchesStatus =
      activeFilter === "all" || task.status === activeFilter;

    const matchesPriority =
      activePriority === "all" ||
      task.priority === activePriority;

    const matchesSubject =
      activeSubject === "all" ||
      (activeSubject === "unassigned"
        ? !task.subjectId
        : task.subjectId === activeSubject);

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description ?? "").toLowerCase().includes(query);

    return (
      matchesStatus &&
      matchesPriority &&
      matchesSubject &&
      matchesSearch
    );
  });

  // Sort filtered tasks.
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // Tasks without due dates always go last.
    if (sortBy === "dueDate") {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
    }

    let comparison = 0;

    switch (sortBy) {
      case "dueDate":
        comparison =
          new Date(a.dueDate!).getTime() -
          new Date(b.dueDate!).getTime();
        break;

      case "priority":
        comparison =
          priorityOrder[a.priority] - priorityOrder[b.priority];
        break;

      case "createdAt":
        comparison =
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime();
        break;

      case "title":
        comparison = a.title.localeCompare(b.title);
        break;
    }

    return sortDirection === "ascending"
      ? comparison
      : -comparison;
  });

  // Reset all filters.
  const clearFilters = () => {
    setSearchQuery("");
    setActiveFilter("all");
    setActivePriority("all");
    setActiveSubject("all");
  };

  // Update a task's status.
  const handleStatusChange = (
    taskId: string,
    status: TaskStatus,
  ) => {
    updateTask.mutate({
      taskId,
      input: { status },
    });
  };

  // Open the delete confirmation dialog.
  const handleDeleteRequest = (taskId: string) => {
    setTaskToDelete(taskId);
  };

  // Delete the selected task.
  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;

    try {
      await deleteTask.mutateAsync(taskToDelete);
      setTaskToDelete(null);
    } catch {
      // Keep the dialog open so the user can see the error.
    }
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
            {/* Task toolbar */}
            {(tasks?.length ?? 0) > 0 && (
              <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                {/* Search and existing filters */}
                <div className="min-w-0 flex-1 space-y-4">
                  <TaskFilters
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    activeFilter={activeFilter}
                    onStatusChange={setActiveFilter}
                    activePriority={activePriority}
                    onPriorityChange={setActivePriority}
                    filterCounts={filterCounts}
                  />

                  {/* Subject filter */}
                  <div className="max-w-xs">
                    <label
                      htmlFor="subject-filter"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Filter by subject
                    </label>

                    <select
                      id="subject-filter"
                      value={activeSubject}
                      onChange={(event) =>
                        setActiveSubject(event.target.value)
                      }
                      disabled={isSubjectsLoading || isSubjectsError}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="all">All subjects</option>

                      <option value="unassigned">
                        No subject assigned
                      </option>

                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>

                    {isSubjectsLoading && (
                      <p className="mt-1 text-xs text-slate-500">
                        Loading subjects...
                      </p>
                    )}

                    {isSubjectsError && (
                      <p className="mt-1 text-xs text-red-600">
                        Unable to load subjects.
                      </p>
                    )}
                  </div>
                </div>

                {/* Sorting controls */}
                <div className="shrink-0">
                  <TaskSort
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    onSortChange={setSortBy}
                    onDirectionChange={setSortDirection}
                  />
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
            {sortedTasks.length > 0 && (
              <div className="grid gap-4">
                {sortedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteRequest}
                    onEdit={setTaskToEdit}
                  />
                ))}
              </div>
            )}

            {/* No matching results */}
            {tasks &&
              tasks.length > 0 &&
              filteredTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
                  <h2 className="font-semibold text-slate-800">
                    No matching tasks
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Try changing your search or filters.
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

      {/* Edit task modal */}
      {taskToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Edit task
              </h2>

              <button
                type="button"
                onClick={() => setTaskToEdit(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <EditTaskForm
              task={taskToEdit}
              onSuccess={() => setTaskToEdit(null)}
              onCancel={() => setTaskToEdit(null)}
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
                onClick={handleConfirmDelete}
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
