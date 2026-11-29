import type { Category } from "@/models/Category";

interface Props {
  categories: Category[];
  selectedIds: number[];
  onChange: (categoryIds: number[]) => void;
}

export function TaskCategoryFilter({
  categories,
  selectedIds,
  onChange,
}: Props) {
  const toggleCategory = (categoryId: number) => {
    onChange(
      selectedIds.includes(categoryId)
        ? selectedIds.filter((id) => id !== categoryId)
        : [...selectedIds, categoryId],
    );
  };

  return (
    <section className="space-y-2 rounded-2xl border border-neutral-100 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold text-neutral-600">
          Filtrar por categoria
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

      {categories.length > 0 ? (
        <div
          role="group"
          aria-label="Categorias"
          className="flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const selected = selectedIds.includes(category.id);
            const color = category.color ?? "#A3A3A3";

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleCategory(category.id)}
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
                {category.name}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-neutral-400">
          Nenhuma categoria disponível
        </p>
      )}
    </section>
  );
}
