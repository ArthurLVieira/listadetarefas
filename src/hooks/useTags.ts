import { TagContext, type TagContextValue } from "@/contexts/TagContext";
import { useContext } from "react";

export function useTags(): TagContextValue {
  const context = useContext(TagContext);
  if (!context) throw new Error("useTags deve ser usado dentro de <TagProvider>");
  return context;
}
