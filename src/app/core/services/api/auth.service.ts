// src/app/core/services/api/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, switchMap, of } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import { GoalDataService } from './goal-data.service';
import { CacheService } from '../cache.service';
import {
  LoginDTO,
  LoginResponse,
  UserRegisterDTO,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from '@/app/shared/models/auth.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService extends BaseApiService {
  private goalDataService = inject(GoalDataService);
  private cacheService = inject(CacheService);

  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  login(credentials: LoginDTO): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.endpoints.auth.login, credentials).pipe(
      tap((response) => this.storeTokens(response)),
      switchMap((response) => {
        // 🔥 PREFETCH: Já carrega a meta do usuário em background
        this.goalDataService.getActiveGoal(response.user.id).subscribe({
          next: (goalData) => {
            console.log('✅ Meta pré-carregada com sucesso:', goalData);
            // Opcional: armazenar no localStorage para acesso ainda mais rápido
            if (goalData) {
              localStorage.setItem('prefetched_goal', JSON.stringify(goalData));
            } else {
              localStorage.removeItem('prefetched_goal');
            }
          },
          error: (error) => console.error('❌ Erro ao pré-carregar meta:', error),
        });

        return of(response);
      }),
    );
  }

  register(userData: UserRegisterDTO): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.endpoints.auth.register, userData).pipe(
      tap((response) => this.storeTokens(response)),
      switchMap((response) => {
        // 🔥 PREFETCH: Também pré-carrega para registro
        this.goalDataService.getActiveGoal(response.user.id).subscribe();
        return of(response);
      }),
    );
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = localStorage.getItem(this.config.refreshTokenKey);
    if (!refreshToken) throw new Error('No refresh token available');

    const request: RefreshTokenRequest = { refreshToken };
    return this.http.post<RefreshTokenResponse>(this.endpoints.auth.refresh, request).pipe(
      tap((response) => {
        localStorage.setItem(this.config.tokenKey, response.accessToken);
      }),
    );
  }

  logout(): Observable<any> {
    const refreshToken = localStorage.getItem(this.config.refreshTokenKey);
    const user = this.getCurrentUser();

    // Limpa cache da meta ao fazer logout
    if (user?.id) {
      this.goalDataService.clearGoalCache(user.id);
    }

    // Limpa cache global
    this.cacheService.clear();

    // Limpa localStorage
    localStorage.removeItem('prefetched_goal');
    localStorage.removeItem('user');

    if (refreshToken) {
      return this.http
        .post(this.endpoints.auth.logout, { refreshToken })
        .pipe(tap(() => this.clearTokens()));
    }

    this.clearTokens();
    return new Observable((subscriber) => {
      subscriber.next(null);
      subscriber.complete();
    });
  }

  private storeTokens(response: LoginResponse): void {
    localStorage.setItem(this.config.tokenKey, response.accessToken);
    localStorage.setItem(this.config.refreshTokenKey, response.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.user));
  }

  private clearTokens(): void {
    localStorage.removeItem(this.config.tokenKey);
    localStorage.removeItem(this.config.refreshTokenKey);
    localStorage.removeItem('user');
    localStorage.removeItem('prefetched_goal');
  }

  getToken(): string | null {
    return localStorage.getItem(this.config.tokenKey);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.config.refreshTokenKey);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch {
      return false;
    }
  }

  private getCurrentUser(): any {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  }
}
