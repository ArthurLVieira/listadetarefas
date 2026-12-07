export interface ApiErrorResponse {
  code?: string | null;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  errors: ApiErrorResponse[] | null;
  message?: string | null;
  path: string | null;
  traceId: string | null;
  timestamp: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  name: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirmRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface RefreshToken {
  refreshToken: string;
}

export interface AuthSession<T> {
  token: string;
  data: T;
}

export interface CategoryRequest {
  name: string;
  description?: string;
  color: string | null;
}

export interface TagRequest {
  name: string;
  color?: string | null;
}

export interface TaskCreateRequest {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  priorityId?: number | null;
  categoryId?: number | null;
  tagIds?: number[] | null;
}

export interface TaskSearchParams {
  categoryIds?: number[];
  title?: string;
  complet?: boolean;
}

export type TaskUpdateRequest = TaskCreateRequest;

export interface TaskReorderItem {
  id: number;
  position: number;
}

export interface TaskReorderRequest {
  items: TaskReorderItem[];
}

export type TaskFilter = "all" | "open" | "completed";
