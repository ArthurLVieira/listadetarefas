import { ColorPicker } from "@/components/categories/ColorPicker";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import type { Tag } from "@/models/Tag";
import { tagSchema, type TagFormData } from "@/schemas/tag.schema";
import { ApiError } from "@/services/api-error";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

interface Props { open: boolean; initial?: Tag | null; onClose: () => void; onSubmit: (data: TagFormData) => Promise<void>; }

export function TagFormSheet({ open, initial, onClose, onSubmit }: Props) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TagFormData>({ resolver: zodResolver(tagSchema), defaultValues: { name: "", color: null } });
  useEffect(() => { if (open) { reset({ name: initial?.name ?? "", color: initial?.color ?? null }); setFormError(null); } }, [open, initial, reset]);
  const submit = async (data: TagFormData) => {
    try { setFormError(null); await onSubmit({ name: data.name.trim(), color: data.color }); onClose(); }
    catch (err) { setFormError(err instanceof ApiError ? err.firstErrorMessage() : "Não foi possível salvar a tag"); }
  };
  return <Sheet open={open} onClose={onClose} title={initial ? "Editar tag" : "Nova tag"} footer={<Button type="submit" form="tag-form" fullWidth loading={isSubmitting}>{initial ? "Salvar alterações" : "Criar tag"}</Button>}>
    <form id="tag-form" onSubmit={handleSubmit(submit)} className="space-y-4 pb-4" noValidate>
      {formError && <Alert message={formError} />}
      <Input label="Nome" placeholder="Ex.: Trabalho, Urgente…" autoFocus maxLength={50} error={errors.name?.message} {...register("name")} />
      <div className="space-y-1.5"><label className="block text-[13px] font-medium text-neutral-700">Cor (opcional)</label><Controller control={control} name="color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />} />{errors.color?.message && <p className="text-xs text-red-600">{errors.color.message}</p>}</div>
    </form>
  </Sheet>;
}
