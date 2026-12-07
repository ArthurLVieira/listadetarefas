import { TagFormSheet } from "@/components/forms/tag/TagFormSheet";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconButton } from "@/components/ui/IconButton";
import { useTags } from "@/hooks/useTags";
import type { Tag } from "@/models/Tag";
import type { TagFormData } from "@/schemas/tag.schema";
import { ApiError } from "@/services/api-error";
import { Loader2, Pencil, Plus, RefreshCw, Tag as TagIcon, Trash2 } from "lucide-react";
import { useState } from "react";

export function TagsPage() {
  const { items, loading, error, refetch, create, update, remove } = useTags();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Tag | null>(null);
  const [deleting, setDeleting] = useState<Tag | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const submit = async (data: TagFormData) => { if (editing) await update(editing.id, data); else await create(data); };
  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true); setDeleteError(null);
    try { await remove(deleting.id); setDeleting(null); }
    catch (err) { setDeleteError(err instanceof ApiError ? err.firstErrorMessage() : "Erro ao excluir tag"); }
    finally { setDeleteLoading(false); }
  };
  return <div className="max-w-2xl mx-auto px-4 lg:px-8 py-5 lg:py-6 space-y-4">
    <div className="flex items-center justify-between gap-3"><p className="text-sm text-neutral-500">{loading ? "Carregando…" : `${items.length} tag${items.length === 1 ? "" : "s"}`}</p><div className="flex gap-1.5">{error && <Button variant="ghost" size="sm" onClick={() => void refetch()} aria-label="Recarregar"><RefreshCw className="h-4 w-4" /></Button>}<Button size="sm" onClick={openCreate} iconLeft={<Plus className="h-4 w-4" />}>Nova</Button></div></div>
    {error && <Alert message={error} />}
    {loading ? <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary-500" /></div> : items.length === 0 ? <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-neutral-100"><TagIcon className="mx-auto mb-3 h-8 w-8 text-neutral-400" /><p className="text-sm text-neutral-600">Nenhuma tag cadastrada</p><Button className="mt-4" size="sm" onClick={openCreate}>Criar primeira tag</Button></div> : <div className="space-y-2">{items.map((tag) => <div key={tag.id} className="group flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-neutral-100 transition-all hover:ring-neutral-200"><span aria-hidden className="h-10 w-10 shrink-0 rounded-2xl ring-1 ring-black/5" style={{ backgroundColor: tag.color ?? "#E5E5E5" }} /><div className="min-w-0 flex-1"><p className="truncate font-medium text-neutral-900">{tag.name}</p><p className="text-xs text-neutral-500">{tag.color ? tag.color.toUpperCase() : "Sem cor"}</p></div><div className="flex items-center gap-0.5"><IconButton label="Editar tag" onClick={() => { setEditing(tag); setFormOpen(true); }}><Pencil className="h-4 w-4" /></IconButton><IconButton label="Excluir tag" variant="danger" onClick={() => { setDeleteError(null); setDeleting(tag); }}><Trash2 className="h-4 w-4" /></IconButton></div></div>)}</div>}
    <TagFormSheet open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSubmit={submit} />
    <ConfirmDialog open={!!deleting} title="Excluir tag" message={deleting ? `Excluir “${deleting.name}”?` : ""} confirmLabel="Excluir" destructive loading={deleteLoading} errorMessage={deleteError} onCancel={() => { setDeleting(null); setDeleteError(null); }} onConfirm={() => void confirmDelete()} />
  </div>;
}
