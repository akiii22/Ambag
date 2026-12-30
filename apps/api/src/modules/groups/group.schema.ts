
import { z } from "zod";

// CREATE GROUP
export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Group name is required.")
    .max(100, "Group name must not exceed 100 characters."),

  description: z
    .string()
    .trim()
    .max(5000, "Description must not exceed 5000 characters.")
    .nullable()
    .optional(),
});



export const updateGroupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Group name is required.")
      .max(100, "Group name must not exceed 100 characters.")
      .optional(),

    description: z
      .string()
      .trim()
      .max(5000, "Description must not exceed 5000 characters.")
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined,
    {
      message: "At least one field must be provided.",
    },
  );


export const createGroupInvitationSchema = z.object({
  inviteeId: z.string().uuid("Invalid student ID."),
});

export type CreateGroupInvitationInput = z.infer<
  typeof createGroupInvitationSchema
>;




// Type inferred from the validation schema.
export type CreateGroupInput = z.infer<
  typeof createGroupSchema
>;

export type UpdateGroupInput = z.infer<
  typeof updateGroupSchema
>;
