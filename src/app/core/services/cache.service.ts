// src/app/core/services/cache.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiryMs: number;
}

@Injectable({
  providedIn: 'root',
})
export class CacheService {
  private cache = new Map<string, CacheItem<any>>();
  private readonly DEFAULT_EXPIRY = 5 * 60 * 1000; // 5 minutos

  /**
   * Armazena um item no cache
   */
  set<T>(key: string, data: T, expiryMs: number = this.DEFAULT_EXPIRY): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiryMs,
    });
  }

  /**
   * Recupera um item do cache se ainda for válido
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) return null;

    // Verifica se expirou
    if (Date.now() - item.timestamp > item.expiryMs) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  /**
   * Recupera como Observable (para integração com serviços HTTP)
   */
  getAsObservable<T>(key: string): Observable<T | null> {
    return of(this.get<T>(key));
  }

  /**
   * Remove um item do cache
   */
  remove(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Limpa todo o cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Remove todos os itens expirados
   */
  cleanExpired(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.expiryMs) {
        this.cache.delete(key);
      }
    }
  }
}
