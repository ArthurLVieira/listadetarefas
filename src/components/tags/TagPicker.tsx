import type { Tag } from "@/models/Tag";
import clsx from "clsx";

interface Props { tags: Tag[]; value: number[]; onChange: (ids: number[]) => void; }

export function TagPicker({ tags, value, onChange }: Props) {
  const toggle = (id: number) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  if (!tags.length) return <p className="text-xs text-neutral-500">Nenhuma tag cadastrada. Você pode criá-las em Tags.</p>;
  return <div className="flex flex-wrap gap-2">
    {tags.map((tag) => {
      const selected = value.includes(tag.id);
      return <button key={tag.id} type="button" aria-pressed={selected} onClick={() => toggle(tag.id)} className={clsx("rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition", selected ? "ring-primary-400 bg-primary-50" : "ring-neutral-200 bg-white hover:bg-neutral-50")}>
        <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: tag.color ?? "#A3A3A3" }} />{tag.name}
      </button>;
    })}
  </div>;
}
