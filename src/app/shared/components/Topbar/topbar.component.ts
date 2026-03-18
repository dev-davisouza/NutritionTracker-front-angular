// src/app/shared/components/Topbar/topbar.component.ts
import { Component, inject, OnInit, OnDestroy, NgZone } from '@angular/core';
import { RouterLink, RouterLinkActive, NavigationEnd, Router } from '@angular/router';
import { AuthService } from '@/app/core/services/api/auth.service';
import { ThemeToggleComponent } from '@/app/shared/components/themeToggle/themeToggle.component';
import { ChangeDetectorRef } from '@angular/core';
import { LogoutComponent } from '@/app/features/auth/logout/logout.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ThemeToggleComponent, LogoutComponent],
  template: `
    <div
      class="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-dark-card/80 backdrop-blur-sm border-b border-gray-200 dark:border-dark-border"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div class="flex justify-between items-center">
          <!-- Logo / Home Link com animação de frutas -->
          <a
            routerLink="/"
            class="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition group"
          >
            <!-- Container da fruta animada -->
            <div class="relative w-8 h-8 flex items-center justify-center">
              <!-- Fruta atual com animação de flutuação -->
              <span
                class="text-2xl absolute"
                [class.floating-fruit]="!isTransitioning"
                [class.fruit-fade-out]="isTransitioning"
              >
                {{ currentFruit }}
              </span>

              <!-- Próxima fruta (aparece durante transição) -->
              @if (isTransitioning) {
                <span class="text-2xl absolute fruit-fade-in">
                  {{ nextFruit }}
                </span>
              }
            </div>

            <span class="hidden sm:inline group-hover:tracking-wide transition-all duration-300">
              Nutrition Tracker
            </span>
          </a>

          <!-- Restante do template permanece igual -->
          <div class="flex items-center gap-2">
            @if (authService.isAuthenticated()) {
              <div class="hidden md:flex items-center gap-1 mr-2">
                <a
                  routerLink="/dashboard"
                  routerLinkActive="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  class="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition"
                >
                  Dashboard
                </a>
                <a
                  routerLink="/foods"
                  routerLinkActive="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  class="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition"
                >
                  Alimentos
                </a>
                <a
                  routerLink="/meals"
                  routerLinkActive="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  class="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition"
                >
                  Refeições
                </a>
                <a
                  routerLink="/progress"
                  routerLinkActive="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  class="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition"
                >
                  Progresso
                </a>
              </div>

              <div class="flex items-center gap-1">
                <a
                  routerLink="/profile"
                  routerLinkActive="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  class="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-hover transition"
                  title="Perfil"
                >
                  <span class="text-xl">👤</span>
                </a>

                <app-theme-toggle />

                <div class="w-px h-6 bg-gray-200 dark:bg-dark-border mx-1"></div>
                <app-logout />
              </div>
            } @else {
              <div class="flex items-center gap-2">
                <app-theme-toggle />
                <a
                  routerLink="/login"
                  class="px-4 py-1.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
                >
                  Entrar
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Animação de flutuação suave com easing personalizado */
      @keyframes float {
        0% {
          transform: translateY(0px) rotate(0deg);
        }
        25% {
          transform: translateY(-6px) rotate(-3deg);
        }
        50% {
          transform: translateY(0px) rotate(0deg);
        }
        75% {
          transform: translateY(4px) rotate(2deg);
        }
        100% {
          transform: translateY(0px) rotate(0deg);
        }
      }

      .floating-fruit {
        animation: float 4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        will-change: transform;
        filter: drop-shadow(0 4px 3px rgb(0 0 0 / 0.07));
      }

      /* Animação para a fruta atual desaparecer - MAIS SUAVE */
      @keyframes fadeOut {
        0% {
          opacity: 1;
          transform: translateY(0) scale(1) rotate(0deg);
        }
        30% {
          opacity: 0.8;
          transform: translateY(-8px) scale(0.95) rotate(-5deg);
        }
        100% {
          opacity: 0;
          transform: translateY(-20px) scale(0.9) rotate(-8deg);
        }
      }

      .fruit-fade-out {
        animation: fadeOut 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        pointer-events: none;
      }

      /* Animação para a nova fruta aparecer - MAIS SUAVE */
      @keyframes fadeIn {
        0% {
          opacity: 0;
          transform: translateY(20px) scale(0.9) rotate(8deg);
        }
        30% {
          opacity: 0.8;
          transform: translateY(8px) scale(0.95) rotate(5deg);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1) rotate(0deg);
        }
      }

      .fruit-fade-in {
        animation: fadeIn 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        pointer-events: none;
        filter: drop-shadow(0 4px 3px rgb(0 0 0 / 0.07));
      }

      /* Efeito de hover no logo */
      .group:hover .floating-fruit {
        animation-duration: 2s;
        filter: drop-shadow(0 10px 8px rgb(0 0 0 / 0.1));
      }

      /* Garantir que as frutas tenham o mesmo tamanho */
      .text-2xl {
        font-size: 1.5rem;
        line-height: 1;
        display: inline-block;
        backface-visibility: hidden;
        -webkit-font-smoothing: antialiased;
      }

      /* Transição suave para todas as propriedades */
      .absolute {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
    `,
  ],
})
export class TopbarComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  private fruits = [
    '🍎',
    '🍐',
    '🍊',
    '🍋',
    '🍌',
    '🍉',
    '🍇',
    '🍓',
    '🫐',
    '🍒',
    '🍑',
    '🥭',
    '🍍',
    '🥥',
    '🥝',
    '🥑',
    '🌽',
  ];

  currentFruitIndex = 0;
  currentFruit = this.fruits[0];
  nextFruit = this.fruits[1];
  isTransitioning = false;

  private intervalId: any;
  private timeoutId: any;

  ngOnInit(): void {
    this.startFruitRotation();

    // Resetar rotação após navegação
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.resetRotation();
    });
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  private startFruitRotation(): void {
    // Aumentei o intervalo para 4 segundos para dar tempo de apreciar a transição mais suave
    this.intervalId = setInterval(() => {
      this.transitionToNextFruit();
    }, 4000);
  }

  private resetRotation(): void {
    this.clearTimers();
    this.startFruitRotation();
  }

  private clearTimers(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private transitionToNextFruit(): void {
    if (this.isTransitioning) return;

    const nextIndex = (this.currentFruitIndex + 1) % this.fruits.length;
    this.nextFruit = this.fruits[nextIndex];
    this.isTransitioning = true;

    // Aumentei o timeout para 700ms para combinar com a nova duração da animação
    this.timeoutId = setTimeout(() => {
      this.currentFruitIndex = nextIndex;
      this.currentFruit = this.fruits[nextIndex];
      this.isTransitioning = false;
      this.timeoutId = null;

      this.cdr.markForCheck();
    }, 700);
  }

  // Debug opcional
  getFruitName(fruit: string): string {
    const names: Record<string, string> = {
      '🍎': 'Maçã',
      '🍐': 'Pera',
      '🍊': 'Laranja',
      '🍋': 'Limão',
      '🍌': 'Banana',
      '🍉': 'Melancia',
      '🍇': 'Uva',
      '🍓': 'Morango',
      '🫐': 'Mirtilo',
      '🍒': 'Cereja',
      '🍑': 'Pêssego',
      '🥭': 'Manga',
      '🍍': 'Abacaxi',
      '🥥': 'Coco',
      '🥝': 'Kiwi',
      '🥑': 'Abacate',
      '🌽': 'Milho',
      '🥕': 'Cenoura',
      '🥦': 'Brócolis',
      '🥬': 'Alface',
      '🥒': 'Pepino',
      '🌶️': 'Pimenta',
      '🧄': 'Alho',
      '🧅': 'Cebola',
      '🥔': 'Batata',
      '🍠': 'Batata doce',
    };
    return names[fruit] || fruit;
  }
}
