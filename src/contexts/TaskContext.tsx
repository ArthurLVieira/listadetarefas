import { useAuth } from "@/hooks/useAuth";
import { Task } from "@/models/Task";
import { taskRepository } from "@/services/api";
import { ApiError } from "@/services/api-error";
import type {
  TaskCreateRequest,
  TaskFilter,
  TaskReorderRequest,
  TaskUpdateRequest,
} from "@/types/api";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface TaskContextValue {
  items: Task[];
  loading: boolean;
  error: string | null;

  fetchAll: () => Promise<void>;
  refetch: () => Promise<void>;

  create: (payload: TaskCreateRequest) => Promise<Task>;
  update: (id: number, payload: TaskUpdateRequest) => Promise<Task>;
  setCompletion: (id: number, completed: boolean) => Promise<Task>;
  reorder: (payload: TaskReorderRequest) => Promise<Task[]>;
  remove: (id: number) => Promise<void>;

  filter: TaskFilter;
  setFilter: (f: TaskFilter) => void;

  categoryFilter: number[];
  setCategoryFilter: (categoryIds: number[]) => void;

  titleFilter: string;
  setTitleFilter: (title: string) => void;

  filteredItems: Task[];
}

export const TaskContext = createContext<TaskContextValue | null>(null);

const byPosition = (a: Task, b: Task) => a.position - b.position;

export function TaskProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<number[]>([]);
  const [titleFilter, setTitleFilter] = useState("");
  const { isAuthenticated } = useAuth();

  const itemsRef = useRef<Task[]>([]);
  itemsRef.current = items;
  const fetchRequestRef = useRef(0);

  const fetchAll = useCallback(async () => {
    const requestId = ++fetchRequestRef.current;
    setLoading(true);
    setError(null);
    try {
      const tasks = await taskRepository.findAll({
        categoryIds: categoryFilter.length > 0 ? categoryFilter : undefined,
        title: titleFilter.trim() || undefined,
        complet:
          filter === "all" ? undefined : filter === "completed",
      });
      if (requestId === fetchRequestRef.current) setItems(tasks);
    } catch (err) {
      if (requestId === fetchRequestRef.current) {
        setError(
          err instanceof ApiError
            ? err.firstErrorMessage()
            : "Erro ao carregar",
        );
      }
    } finally {
      if (requestId === fetchRequestRef.current) setLoading(false);
    }
  }, [categoryFilter, filter, titleFilter]);

  useEffect(() => {
    if (!isAuthenticated) {
      fetchRequestRef.current += 1;
      setItems([]);
      setLoading(false);
      if (categoryFilter.length > 0) setCategoryFilter([]);
      return;
    }
    void fetchAll();
  }, [categoryFilter, fetchAll, isAuthenticated]);

  const create = useCallback(
    async (payload: TaskCreateRequest): Promise<Task> => {
      const created = await taskRepository.insert(payload);
      setItems((prev) =>
        (
          categoryFilter.length === 0 ||
          (created.category !== null &&
            categoryFilter.includes(created.category.id))
            ? [...prev, created]
            : prev
        ).sort(byPosition),
      );
      return created;
    },
    [categoryFilter],
  );

  const update = useCallback(
    async (id: number, payload: TaskUpdateRequest): Promise<Task> => {
      const updated = await taskRepository.update(id, payload);
      setItems((prev) =>
        prev
          .map((t) => (t.id === id ? updated : t))
          .filter(
            (task) =>
              categoryFilter.length === 0 ||
              (task.category !== null &&
                categoryFilter.includes(task.category.id)),
          )
          .sort(byPosition),
      );
      return updated;
    },
    [categoryFilter],
  );

  const setCompletion = useCallback(
    async (id: number, completed: boolean): Promise<Task> => {
      const snapshot = itemsRef.current;
      setItems((prev) =>
        prev
          .map((t) =>
            t.id === id ? Task.fromRaw({ ...t, completed }) : t,
          )
          .sort(byPosition),
      );
      try {
        const updated = await taskRepository.setCompletion(id, completed);
        setItems((prev) =>
          prev.map((t) => (t.id === id ? updated : t)).sort(byPosition),
        );
        return updated;
      } catch (err) {
        setItems(snapshot);
        throw err;
      }
    },
    [],
  );

  const remove = useCallback(async (id: number): Promise<void> => {
    const snapshot = itemsRef.current;
    setItems((prev) => prev.filter((t) => t.id !== id));
    try {
      await taskRepository.remove(id);
    } catch (err) {
      setItems(snapshot);
      throw err;
    }
  }, []);

  const reorder = useCallback(
    async (payload: TaskReorderRequest): Promise<Task[]> => {
      const reordered = await taskRepository.reorder(payload);
      setItems((previous) => {
        const reorderedById = new Map(reordered.map((task) => [task.id, task]));
        return previous
          .map((task) => reorderedById.get(task.id) ?? task)
          .sort(byPosition);
      });
      return reordered;
    },
    [],
  );

  const filteredItems = useMemo(() => {
    if (filter === "open") return items.filter((t) => !t.completed);
    if (filter === "completed") return items.filter((t) => t.completed);

    return items;
  }, [items, filter]);

  const value = useMemo<TaskContextValue>(
    () => ({
      items,
      loading,
      error,
      fetchAll,
      refetch: fetchAll,
      create,
      update,
      setCompletion,
      reorder,
      remove,
      filter,
      setFilter,
      categoryFilter,
      setCategoryFilter,
      titleFilter,
      setTitleFilter,
      filteredItems,
    }),
    [
      items,
      loading,
      error,
      fetchAll,
      create,
      update,
      setCompletion,
      reorder,
      remove,
      filter,
      filteredItems,
      categoryFilter,
      titleFilter,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
