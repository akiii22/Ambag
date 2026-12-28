
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateSubject } from "../../hooks/useSubjects";

const subjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Subject name is required.")
    .max(100, "Subject name must not exceed 100 characters."),

  description: z
    .string()
    .max(5000, "Description must not exceed 5000 characters.")
    .optional(),
});

type SubjectFormValues = z.infer<typeof subjectSchema>;

interface CreateSubjectFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateSubjectForm({
  onSuccess,
  onCancel,
}: CreateSubjectFormProps) {
  const createSubject = useCreateSubject();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (values: SubjectFormValues) => {
    try {
      await createSubject.mutateAsync({
        name: values.name,
        description: values.description?.trim() || null,
      });

      onSuccess();
    } catch {
      // The mutation error is displayed below the form.
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label
          htmlFor="subject-name"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Subject name
        </label>

        <input
          id="subject-name"
          {...register("name")}
          placeholder="e.g. Mathematics"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.name && (
          <p className="mt-1 text-sm text-red-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="subject-description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="subject-description"
          {...register("description")}
          rows={3}
          placeholder="Add details about this subject..."
          className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      {createSubject.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {createSubject.error instanceof Error
            ? createSubject.error.message
            : "Unable to create subject. Please try again."}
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
          disabled={createSubject.isPending}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createSubject.isPending ? "Creating..." : "Create subject"}
        </button>
      </div>
    </form>
  );
}
