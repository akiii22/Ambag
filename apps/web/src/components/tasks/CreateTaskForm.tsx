
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateTask } from "../../hooks/useTasks";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(150),
  description: z.string().max(5000).optional(),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface CreateTaskFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateTaskForm({
  onSuccess,
  onCancel,
}: CreateTaskFormProps) {
  const createTask = useCreateTask();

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
      });

      onSuccess();
    } catch {
      // The mutation error is displayed below the form.
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-medium text-slate-700">
          Task title
        </label>
        <input
          id="title"
          {...register("title")}
          placeholder="e.g. Complete research paper"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm font-medium text-slate-700">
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
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="priority" className="mb-2 block text-sm font-medium text-slate-700">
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

      <div>
        <label htmlFor="dueDate" className="mb-2 block text-sm font-medium text-slate-700">
          Due date (optional)
        </label>
        <input
          id="dueDate"
          type="date"
          {...register("dueDate")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {createTask.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {createTask.error instanceof Error
            ? createTask.error.message
            : "Unable to create task. Please try again."}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={createTask.isPending}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createTask.isPending ? "Creating..." : "Create task"}
        </button>
      </div>
    </form>
  );
}
