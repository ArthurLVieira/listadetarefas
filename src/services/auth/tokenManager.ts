import axios from "axios";
import { env } from "../../config/env";
import type { RawUser } from "../../models/User";
import { jwtDecode } from "jwt-decode";
import type { AuthResponse } from "../../types/api";
import { Storage } from "@/utils/storage";

export const TOKEN_KEY = "@listadetarefas:token";
export const REFRESH_TOKEN_KEY = "@listadetarefas:refreshToken";
export const EXPIRES_KEY = "@listadetarefas:expiresAt";
export const USER_KEY = "@listadetarefas:user";

export type TokenEvent =
  | "session:refreshd"
  | "session:warning"
  | "session:expired";

interface TokenState {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
  user: RawUser | null;
}

interface JwtPayload {
  sub: string;
  userId: number;
  name: string;
  iat: number;
  exp: number;
}

class tokenManager {
  private static readonly SESSION_WARNING_MS = 60_000;
  private state: TokenState | null = null;
  private refreshPromise: Promise<string> | null = null;
  private warningTimer: ReturnType<typeof setTimeout> | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<(event: TokenEvent) => void> = new Set();
  private baseUrl = env.apiUrl;

  constructor() {}

  hydrate(): void {
    const accessToken = Storage.get<string>(TOKEN_KEY);
    const refreshToken = Storage.get<string>(REFRESH_TOKEN_KEY);
    const expiresAt = Storage.get<number>(EXPIRES_KEY);

    if (!accessToken || !refreshToken || !expiresAt) {
      this.state = null;
      return;
    }

    const tokenUser = this.decodeUserFromToken(accessToken);

    if (!tokenUser || expiresAt <= Date.now()) {
      this.clearSession();
      return;
    }

    const storedUser = Storage.get<RawUser>(USER_KEY);
    const user =
      storedUser?.id === tokenUser.id &&
      storedUser.email === tokenUser.email &&
      typeof storedUser.name === "string" &&
      storedUser.name.trim().length > 0
        ? { ...tokenUser, name: storedUser.name }
        : tokenUser;

    this.state = { accessToken, refreshToken, expiresAt, user };
    this.scheduleSessionTimers();
  }

  setSession(session: AuthResponse, remember: boolean): void {
    const user = this.decodeUserFromToken(session.accessToken);
    if (!user) throw new Error("Token de acesso inválido");
    if (!Number.isFinite(session.expiresIn) || session.expiresIn <= 0) {
      throw new Error("Tempo de expiração da sessão inválido");
    }

    Storage.setRemenbered(remember);

    const expiresAt = Date.now() + session.expiresIn;

    this.state = {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      expiresAt,
      user,
    };

    Storage.set(TOKEN_KEY, session.accessToken);
    Storage.set(REFRESH_TOKEN_KEY, session.refreshToken);
    Storage.set(EXPIRES_KEY, expiresAt);
    Storage.set(USER_KEY, user);

    this.scheduleSessionTimers();
  }

  clearSession(): void {
    this.state = null;
    Storage.clearAuth();
    this.cancelSessionTimers();
  }

  getAccessToken(): string | null {
    return this.state?.accessToken ?? null;
  }

  getRefreshToken(): string | null {
    return this.state?.refreshToken ?? null;
  }

  getUser(): RawUser | null {
    return this.state?.user ?? null;
  }

  updateUser(user: RawUser): void {
    if (!this.state) throw new Error("Não há uma sessão autenticada");

    this.state = { ...this.state, user };
    Storage.set(USER_KEY, user);
  }

  isAuthenticated(): boolean {
    return this.state !== null;
  }

  isExpringSoon(threshold: number = 120_000): boolean {
    if (!this.state || !this.state.expiresAt) {
      return false;
    }

    return this.state.expiresAt - Date.now() < threshold;
  }

  async refreshToken(): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.doRefreshToken().finally(() => {
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  private async doRefreshToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();

    if (!this.state || !this.state.refreshToken) {
      throw new Error("Sem refresh token disponível");
    }

    const { data } = await axios.post<AuthResponse>(
      `${this.baseUrl}/auth/refresh`,
      {
        refreshToken,
      },
      { timeout: 15_000 },
    );

    this.setSession(data, Storage.isRemenbered());
    this.notifyListeners("session:refreshd");

    return data.accessToken;
  }

  private cancelSessionTimers(): void {
    if (this.warningTimer) {
      clearTimeout(this.warningTimer);
      this.warningTimer = null;
    }
    if (this.expiryTimer) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }

  private static readonly DEFAULT_EXPIRY_THRESHOLD_MS = 120_000;

  isExpiringSoon(
    threshold: number = tokenManager.DEFAULT_EXPIRY_THRESHOLD_MS,
  ): boolean {
    if (!this.state?.expiresAt) return false;

    if (!this.state.accessToken) return false;

    const remaining = this.state.expiresAt - Date.now();

    return remaining <= threshold;
  }

  on(listener: (event: TokenEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(event: TokenEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }

  getRemainingTime(): number | null {
    if (!this.state || !this.state.expiresAt) {
      return null;
    }

    return this.state.expiresAt - Date.now();
  }

  getExpiresAt(): number | null {
    return this.state?.expiresAt ?? null;
  }

  private scheduleSessionTimers(): void {
    this.cancelSessionTimers();

    if (!this.state || !this.state.expiresAt) {
      return;
    }

    const expiresAt = this.state.expiresAt;
    const remainingTime = expiresAt - Date.now();
    if (remainingTime <= 0) {
      this.expireSession();
      return;
    }

    this.warningTimer = setTimeout(() => {
      if (this.state?.expiresAt === expiresAt) {
        this.notifyListeners("session:warning");
      }
    }, Math.max(remainingTime - tokenManager.SESSION_WARNING_MS, 0));

    this.expiryTimer = setTimeout(() => {
      if (this.state?.expiresAt === expiresAt) this.expireSession();
    }, remainingTime);
  }

  private expireSession(): void {
    if (!this.state) return;
    this.clearSession();
    this.notifyListeners("session:expired");
  }

  decodeUserFromToken(token: string): RawUser | null {
    try {
      const payload = jwtDecode<JwtPayload>(token);
      return {
        email: payload.sub,
        name: payload.name,
        id: payload.userId,
      };
    } catch {
      return null;
    }
  }
}

export const tokenManagerInstance = new tokenManager();
