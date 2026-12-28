
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useCreateTask } from "../../hooks/useTasks";
import { useSubjects } from "../../hooks/useSubjects";

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required")
    .max(150),

  description: z
    .string()
    .max(5000)
    .optional(),

  priority: z.enum(["low", "medium", "high"]),

  dueDate: z.string().optional(),

  subjectId: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface CreateTaskFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialSubjectId?: string;
}

export default function CreateTaskForm({
  onSuccess,
  onCancel,
  initialSubjectId = "",
}: CreateTaskFormProps) {
  const createTask = useCreateTask();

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
  title: "",
  description: "",
  priority: "medium",
  dueDate: "",
  subjectId: initialSubjectId || "",
},
  });

  const onSubmit = async (values: TaskFormValues) => {
    try {
      await createTask.mutateAsync({
        title: values.title,
        description: values.description || null,
        priority: values.priority,

        dueDate: values.dueDate
          ? new Date(`${values.dueDate}T12:00:00`).toISOString()
          : null,

        subjectId: values.subjectId || null,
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
          htmlFor="title"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Task title
        </label>

        <input
          id="title"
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
          htmlFor="description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="description"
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

      {/* Subject selection */}
      <div>
        <label
          htmlFor="subjectId"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Subject
          <span className="ml-1 font-normal text-slate-400">
            (Optional)
          </span>
        </label>

        <select
          id="subjectId"
          {...register("subjectId")}
          disabled={isSubjectsLoading}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">
            {isSubjectsLoading
              ? "Loading subjects..."
              : "No subject"}
          </option>

          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>

        {isSubjectsError && (
          <p className="mt-1 text-sm text-red-600">
            Unable to load subjects. You can still create a personal task.
          </p>
        )}

        {!isSubjectsLoading &&
          !isSubjectsError &&
          subjects.length === 0 && (
            <p className="mt-1 text-xs text-slate-400">
              You haven't created any subjects yet.
            </p>
          )}
      </div>

      {/* Priority */}
      <div>
        <label
          htmlFor="priority"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Priority
        </label>

        <select
          id="priority"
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
          htmlFor="dueDate"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Due date (optional)
        </label>

        <input
          id="dueDate"
          type="date"
          {...register("dueDate")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* API error */}
      {createTask.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {createTask.error instanceof Error
            ? createTask.error.message
            : "Unable to create task. Please try again."}
        </p>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={createTask.isPending}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={createTask.isPending || isSubjectsLoading}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createTask.isPending ? "Creating..." : "Create task"}
        </button>
      </div>
    </form>
  );
}
