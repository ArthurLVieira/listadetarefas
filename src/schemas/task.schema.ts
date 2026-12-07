import { z } from "zod";

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Título é obrigatório")
    .max(200, "Título deve ter no máximo 200 caracteres"),
  description: z.string().trim().max(5000, "Descrição muito longa").optional(),
  dueDate: z.string().optional(),
  priorityId: z.number().int().positive(),
  categoryId: z.number().int().positive().nullable(),
  tagIds: z.array(z.number().int().positive()),
});

export type TaskFormData = z.infer<typeof taskSchema>;
