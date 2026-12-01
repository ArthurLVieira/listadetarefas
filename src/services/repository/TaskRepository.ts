import type { AxiosInstance } from "axios";
import { BaseRepository } from "./BaseRepository";
import { Task } from "@/models/Task";
import type {
  TaskCreateRequest,
  TaskReorderRequest,
  TaskSearchParams,
  TaskUpdateRequest,
} from "@/types/api";

export class TaskRepository extends BaseRepository {
  constructor(http: AxiosInstance) {
    super(http, "/tasks");
  }

  findAll(params: TaskSearchParams = {}): Promise<Task[]> {
    return this.get<Task[]>("", {
      params,
      paramsSerializer: { indexes: null },
    });
  }

  findById(id: number): Promise<Task> {
    return this.get<Task>(`/${id}`);
  }

  insert(payload: TaskCreateRequest): Promise<Task> {
    return this.post<Task, TaskCreateRequest>("", payload);
  }

  update(id: number, payload: TaskUpdateRequest): Promise<Task> {
    return this.put<Task, TaskUpdateRequest>(`/${id}`, payload);
  }

  setCompletion(id: number, completed: boolean): Promise<Task> {
    return this.patch<Task, { completed: boolean }>(`/${id}/completion`, {
      completed,
    });
  }

  reorder(payload: TaskReorderRequest): Promise<Task[]> {
    return this.put<Task[], TaskReorderRequest>("/reorder", payload);
  }

  remove(id: number): Promise<Task> {
    return this.delete(`/${id}`);
  }
}
