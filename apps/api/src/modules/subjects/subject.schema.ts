import { z } from 'zod'

export const createSubjectSchema = z.object({ 
    name: 
z.string().
trim().
min(1, { message: "Subject name is required." }).
max(100, { message: "Subject name must be less than 100 characters." }),

    description:
z.string().
trim().
max(5000, { message: "Subject description must be less than 500 characters." }).
nullable().
optional(),
})

export const updateSubjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Subject name is required.")
      .max(100, "Subject name must not exceed 100 characters.")
      .optional(),

    description: z
      .string()
      .trim()
      .max(5000, "Description must not exceed 5000 characters.")
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>