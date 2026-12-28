
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useUpdateTask } from "../../hooks/useTasks";
import { useSubjects } from "../../hooks/useSubjects";
import type { Task } from "../../types/task.types";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(150),
  description: z.string().max(5000).optional(),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
  subjectId: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface EditTaskFormProps {
  task: Task;
  onSuccess: () => void;
  onCancel: () => void;
}

// Convert the existing ISO date into the format required by input[type="date"].
function formatDateForInput(date: string | null): string {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function EditTaskForm({
  task,
  onSuccess,
  onCancel,
}: EditTaskFormProps) {
  const updateTask = useUpdateTask();

  const {
    data: subjects = [],
    isLoading: isSubjectsLoading,
    isError: isSubjectsError,
  } = useSubjects();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task.title,
      description: task.description ?? "",
      priority: task.priority,
      dueDate: formatDateForInput(task.dueDate),
      subjectId: task.subjectId ?? "",
    },
  });

  const onSubmit = async (values: TaskFormValues) => {
    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        input: {
          title: values.title,
          description: values.description || null,
          priority: values.priority,
          dueDate: values.dueDate
            ? new Date(`${values.dueDate}T12:00:00`).toISOString()
            : null,
          subjectId: values.subjectId || null,
        },
      });

      onSuccess();
    } catch {
      // The mutation error is displayed below the form.
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Task title */}
      <div>
        <label
          htmlFor="edit-title"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Task title
        </label>

        <input
          id="edit-title"
          {...register("title")}
          placeholder="e.g. Complete research paper"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.title && (
          <p className="mt-1 text-sm text-red-600">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="edit-description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="edit-description"
          {...register("description")}
          rows={3}
          placeholder="Add more details about this task..."
          className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="edit-subject"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Subject
        </label>

        <select
          id="edit-subject"
          {...register("subjectId")}
          disabled={isSubjectsLoading || isSubjectsError}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
        >
          <option value="">No subject</option>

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
            Unable to load subjects. Please try again.
          </p>
        )}
      </div>

      {/* Priority */}
      <div>
        <label
          htmlFor="edit-priority"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Priority
        </label>

        <select
          id="edit-priority"
          {...register("priority")}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Due date */}
      <div>
        <label
          htmlFor="edit-dueDate"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Due date (optional)
        </label>

        <input
          id="edit-dueDate"
          type="date"
          {...register("dueDate")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* API error */}
      {updateTask.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {updateTask.error instanceof Error
            ? updateTask.error.message
            : "Unable to update task. Please try again."}
        </p>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={updateTask.isPending}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={updateTask.isPending || isSubjectsLoading || isSubjectsError}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {updateTask.isPending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
