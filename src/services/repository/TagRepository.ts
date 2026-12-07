import type { AxiosInstance } from "axios";
import { Tag } from "@/models/Tag";
import type { TagRequest } from "@/types/api";
import { BaseRepository } from "./BaseRepository";

export class TagRepository extends BaseRepository {
  constructor(http: AxiosInstance) {
    super(http, "/tags");
  }

  findAll(): Promise<Tag[]> {
    return this.get<Tag[]>("");
  }

  findById(id: number): Promise<Tag> {
    return this.get<Tag>(`/${id}`);
  }

  insert(payload: TagRequest): Promise<Tag> {
    return this.post<Tag, TagRequest>("", payload);
  }

  update(id: number, payload: TagRequest): Promise<Tag> {
    return this.put<Tag, TagRequest>(`/${id}`, payload);
  }

  remove(id: number): Promise<void> {
    return this.delete<void>(`/${id}`);
  }
}
