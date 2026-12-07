import { z } from "zod";

export const tagSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").max(50, "Nome deve ter no máximo 50 caracteres"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Cor inválida").nullable(),
});

export type TagFormData = z.infer<typeof tagSchema>;
