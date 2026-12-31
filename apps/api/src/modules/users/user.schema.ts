import { z } from "zod";

export const updateDiscoverabilitySchema = z.object({
  discoverability: z.enum([
    "ALL_STUDENTS",
    "SCHOOL_ONLY",
    "NOBODY",
  ]),
});

export type UpdateDiscoverabilityInput = z.infer<
  typeof updateDiscoverabilitySchema
>;