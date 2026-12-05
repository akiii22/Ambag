
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(150, "Task title must not exceed 150 characters."),

  description: z
    .string()
    .trim()
    .max(5000, "Description is too long.")
    .nullable()
    .optional(),


      status: z
    .enum(["todo", "in_progress", "completed"])
    .optional(),


  priority: z
    .enum(["low", "medium", "high"])
    .optional(),

  dueDate: z
    .iso
    .datetime()
    .nullable()
    .optional(),

  subjectId: z
    .uuid()
    .nullable()
    .optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided.",
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
