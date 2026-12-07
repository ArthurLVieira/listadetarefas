import { useAuth } from "@/hooks/useAuth";
import { Tag } from "@/models/Tag";
import { tagRepository } from "@/services/api";
import { ApiError } from "@/services/api-error";
import type { TagRequest } from "@/types/api";
import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

const byName = (a: Tag, b: Tag) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" });

export interface TagContextValue {
  items: Tag[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  refetch: () => Promise<void>;
  fetchId: (id: number) => Promise<Tag | null>;
  create: (payload: TagRequest) => Promise<Tag>;
  update: (id: number, payload: TagRequest) => Promise<Tag>;
  remove: (id: number) => Promise<void>;
}

export const TagContext = createContext<TagContextValue | null>(null);

export function TagProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const requestRef = useRef(0);

  const fetchAll = useCallback(async () => {
    const id = ++requestRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await tagRepository.findAll();
      if (id === requestRef.current) setItems(result.sort(byName));
    } catch (err) {
      if (id === requestRef.current) setError(err instanceof ApiError ? err.firstErrorMessage() : "Erro ao carregar tags");
    } finally {
      if (id === requestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      requestRef.current += 1;
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }
    void fetchAll();
    return () => { requestRef.current += 1; };
  }, [fetchAll, isAuthenticated]);

  const fetchId = useCallback(async (id: number) => {
    try {
      const found = await tagRepository.findById(id);
      setItems((prev) => [...prev.filter((tag) => tag.id !== id), found].sort(byName));
      return found;
    } catch (err) {
      setError(err instanceof ApiError ? err.firstErrorMessage() : "Erro ao carregar tag");
      return null;
    }
  }, []);

  const create = useCallback(async (payload: TagRequest) => {
    const created = await tagRepository.insert(payload);
    setItems((prev) => [...prev, created].sort(byName));
    return created;
  }, []);

  const update = useCallback(async (id: number, payload: TagRequest) => {
    const updated = await tagRepository.update(id, payload);
    setItems((prev) => [...prev.filter((tag) => tag.id !== id), updated].sort(byName));
    return updated;
  }, []);

  const remove = useCallback(async (id: number) => {
    const snapshot = itemsRef.current;
    setItems((prev) => prev.filter((tag) => tag.id !== id));
    try {
      await tagRepository.remove(id);
    } catch (err) {
      setItems(snapshot);
      throw err;
    }
  }, []);

  const value = useMemo(() => ({
    items: isAuthenticated ? items : [],
    loading: isAuthenticated && loading,
    error: isAuthenticated ? error : null,
    fetchAll, refetch: fetchAll, fetchId, create, update, remove,
  }), [isAuthenticated, items, loading, error, fetchAll, fetchId, create, update, remove]);

  return <TagContext.Provider value={value}>{children}</TagContext.Provider>;
}
