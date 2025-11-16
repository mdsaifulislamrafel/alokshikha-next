import { z } from "zod";

export const subcategorySchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  description: z
    .string()
    .min(10, { message: "Description must be at least 10 characters" }),
  category: z.string().min(1, { message: "Category ID is required" }),
});

export type SubcategoryFormValues = z.infer<typeof subcategorySchema>;
