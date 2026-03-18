// src/app/core/services/config.service.ts
import { Injectable } from '@angular/core';
import { environment } from '@/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private readonly config = environment;

  get apiUrl(): string {
    return this.config.apiUrl;
  }

  get tokenKey(): string {
    return this.config.tokenKey;
  }

  get refreshTokenKey(): string {
    return this.config.refreshTokenKey;
  }

  get appName(): string {
    return this.config.appName;
  }

  get version(): string {
    return this.config.version;
  }

  get isProduction(): boolean {
    return this.config.production;
  }

  // URLs completas dos endpoints
  get endpoints() {
    return {
      auth: {
        login: `${this.apiUrl}/auth/login`,
        register: `${this.apiUrl}/auth/register`,
        refresh: `${this.apiUrl}/auth/refresh`,
        logout: `${this.apiUrl}/auth/logout`,
        logoutAll: `${this.apiUrl}/auth/logout-all`,
      },
      nutrients: `${this.apiUrl}/nutrients`,
      foods: `${this.apiUrl}/foods`,
      meals: `${this.apiUrl}/meals`,
      users: `${this.apiUrl}/users`,
      progress: {
        LOGS: `${this.apiUrl}/progress/logs`,
        LOG_BY_ID: (id: number) => `${this.apiUrl}/progress/logs/${id}`,
        LOG_BY_USER: (userId: number) => `${this.apiUrl}/progress/users/${userId}/logs`,
        LOG_BY_DATE: (userId: number) => `${this.apiUrl}/progress/users/${userId}/logs/date`,
        GOALS: `${this.apiUrl}/progress/goals`,
        GOAL_BY_USER: (userId: number) => `${this.apiUrl}/progress/users/${userId}/goals`,
      },
      health: `${this.apiUrl}/health`,
    };
  }
}
