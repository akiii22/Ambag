
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateGroup } from "../../hooks/useGroups";

const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Group name is required.")
    .max(100, "Group name must not exceed 100 characters."),
  description: z
    .string()
    .trim()
    .max(5000, "Description must not exceed 5000 characters.")
    .optional(),
});

type CreateGroupFormValues = z.infer<typeof createGroupSchema>;

interface CreateGroupFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateGroupForm({
  onSuccess,
  onCancel,
}: CreateGroupFormProps) {
  const createGroup = useCreateGroup();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateGroupFormValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (values: CreateGroupFormValues) => {
    try {
      await createGroup.mutateAsync({
        name: values.name,
        description: values.description || null,
      });

      onSuccess();
    } catch {
      // The mutation error is displayed below.
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Group Name */}
      <div>
        <label
          htmlFor="group-name"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Group name
        </label>

        <input
          id="group-name"
          type="text"
          placeholder="e.g. Web Development Team"
          {...register("name")}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.name && (
          <p className="mt-1 text-sm text-red-600">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="group-description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
          <span className="ml-1 text-slate-400">(Optional)</span>
        </label>

        <textarea
          id="group-description"
          rows={4}
          placeholder="What is this group about?"
          {...register("description")}
          className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* API Error */}
      {createGroup.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {createGroup.error instanceof Error
            ? createGroup.error.message
            : "Unable to create group. Please try again."}
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={createGroup.isPending}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={createGroup.isPending}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createGroup.isPending ? "Creating..." : "Create group"}
        </button>
      </div>
    </form>
  );
}
