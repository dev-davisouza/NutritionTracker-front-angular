import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark' | 'system';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'theme-preference';

  // Signals para tema
  private currentThemeSignal = signal<Theme>('system');
  public currentTheme = this.currentThemeSignal.asReadonly();

  // Signal para o tema efetivo (light/dark após resolver 'system')
  public effectiveTheme = signal<'light' | 'dark'>('light');

  constructor() {
    // Inicializar tema
    this.initTheme();

    // Efeito para aplicar tema quando mudar
    effect(() => {
      const theme = this.currentThemeSignal();
      const effective = this.resolveTheme(theme);
      this.effectiveTheme.set(effective);
      this.applyTheme(effective);
    });
  }

  private initTheme(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Carregar preferência salva
    const saved = localStorage.getItem(this.STORAGE_KEY) as Theme | null;
    if (saved && ['light', 'dark', 'system'].includes(saved)) {
      this.currentThemeSignal.set(saved);
    } else {
      // Detectar preferência do sistema
      this.currentThemeSignal.set('system');
    }
  }

  private resolveTheme(theme: Theme): 'light' | 'dark' {
    if (theme !== 'system') return theme;

    if (!isPlatformBrowser(this.platformId)) return 'light';

    // Detectar preferência do sistema
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Aplicar classe no HTML
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }

    // Salvar preferência
    localStorage.setItem(this.STORAGE_KEY, this.currentThemeSignal());
  }

  setTheme(theme: Theme): void {
    this.currentThemeSignal.set(theme);
  }

  toggleTheme(): void {
    const current = this.currentThemeSignal();
    if (current === 'light') this.setTheme('dark');
    else if (current === 'dark') this.setTheme('system');
    else this.setTheme('light');
  }
}
