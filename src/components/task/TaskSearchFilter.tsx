import { TaskCategoryFilter } from "@/components/task/TaskCategoryFilter";
import { TaskFilterBar } from "@/components/task/TaskFilterBar";
import { TaskTagFilter } from "@/components/task/TaskTagFilter";
import type { Category } from "@/models/Category";
import type { Tag } from "@/models/Tag";
import type { TaskFilter } from "@/types/api";
import clsx from "clsx";
import { ChevronDown, Search } from "lucide-react";
import { useState } from "react";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  filter: TaskFilter;
  onFilterChange: (value: TaskFilter) => void;
  categories: Category[];
  selectedCategoryIds: number[];
  onCategoryChange: (categoryIds: number[]) => void;
  tags: Tag[];
  selectedTagIds: number[];
  onTagChange: (tagIds: number[]) => void;
}

export function TaskSearchFilter({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  categories,
  selectedCategoryIds,
  onCategoryChange,
  tags,
  selectedTagIds,
  onTagChange,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters =
    selectedCategoryIds.length +
    selectedTagIds.length +
    (filter === "all" ? 0 : 1);

  return (
    <div className="space-y-2">
      <label className="relative block">
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar tarefas pelo título"
          aria-label="Buscar tarefas pelo título"
          className="h-10 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-sm text-neutral-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
      </label>

      <section className="overflow-hidden rounded-2xl border border-neutral-100 bg-white">
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="task-search-filters"
          className="flex h-11 w-full items-center gap-2 px-3 text-left text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
        >
          <ChevronDown
            aria-hidden="true"
            className={clsx(
              "h-4 w-4 shrink-0 text-neutral-400 transition-transform",
              !filtersOpen && "-rotate-90",
            )}
          />
          <span>Filtros</span>
          {activeFilters > 0 && (
            <span className="ml-auto rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
              {activeFilters} ativo{activeFilters === 1 ? "" : "s"}
            </span>
          )}
        </button>

        {filtersOpen && (
          <div
            id="task-search-filters"
            className="space-y-3 border-t border-neutral-100 px-3 py-3"
          >
            <TaskFilterBar value={filter} onChange={onFilterChange} />
            <TaskCategoryFilter
              categories={categories}
              selectedIds={selectedCategoryIds}
              onChange={onCategoryChange}
            />
            <TaskTagFilter
              tags={tags}
              selectedIds={selectedTagIds}
              onChange={onTagChange}
            />
          </div>
        )}
      </section>
    </div>
  );
}
