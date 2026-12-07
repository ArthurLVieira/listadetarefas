import type { Tag } from "@/models/Tag";

interface Props {
  tags: Tag[];
  selectedIds: number[];
  onChange: (tagIds: number[]) => void;
}

export function TaskTagFilter({ tags, selectedIds, onChange }: Props) {
  const toggleTag = (tagId: number) => {
    onChange(
      selectedIds.includes(tagId)
        ? selectedIds.filter((id) => id !== tagId)
        : [...selectedIds, tagId],
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold text-neutral-600">
          Filtrar por tag
        </h2>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            Limpar filtro
          </button>
        )}
      </div>

      {tags.length > 0 ? (
        <div role="group" aria-label="Tags" className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const selected = selectedIds.includes(tag.id);
            const color = tag.color ?? "#A3A3A3";

            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                aria-pressed={selected}
                className={[
                  "inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-sm transition-colors",
                  selected
                    ? "bg-neutral-100 text-neutral-900"
                    : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50",
                ].join(" ")}
                style={selected ? { borderColor: color } : undefined}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {tag.name}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-neutral-400">Nenhuma tag disponível</p>
      )}
    </div>
  );
}
