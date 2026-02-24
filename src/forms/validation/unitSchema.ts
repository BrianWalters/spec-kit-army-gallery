import { z } from "zod";

const intField = z.coerce
  .number({ invalid_type_error: "Must be an integer" })
  .int("Must be an integer")
  .min(0, "Must be 0 or greater");

const optionalIntField = z.union([
  z.literal("").transform(() => null),
  z.coerce
    .number({ invalid_type_error: "Must be an integer" })
    .int("Must be an integer")
    .min(0, "Must be 0 or greater"),
]);

export const unitCreateSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  movement: intField,
  toughness: intField,
  save: intField,
  wounds: intField,
  leadership: intField,
  objectiveControl: intField,
  invulnerabilitySave: optionalIntField,
  description: z
    .string()
    .trim()
    .transform((v) => v || null),
});

export const unitUpdateSchema = unitCreateSchema.extend({
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens"
    ),
});

export type UnitCreateInput = z.infer<typeof unitCreateSchema>;
export type UnitUpdateInput = z.infer<typeof unitUpdateSchema>;
