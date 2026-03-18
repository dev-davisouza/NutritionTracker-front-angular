// src/app/features/home/components/hero-section.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { StatItemComponent } from '@/app/shared/components/StatItem/stat-item.component';
import { ContainerComponent } from '@/app/shared/components/Container/container.component';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [RouterLink, StdButtonComponent, StatItemComponent, ContainerComponent],
  template: `
    <section class="relative overflow-hidden bg-gray-100 dark:bg-dark-bg pt-20">
      <!-- Conteúdo Hero -->
      <app-container customClass="relative py-16 md:py-24">
        <div class="grid md:grid-cols-2 gap-12 items-center">
          <!-- Texto -->
          <div class="text-left">
            <div class="flex items-center gap-2 mb-6">
              <span class="text-4xl drop-shadow-lg">🍎</span>
              <h1
                class="text-3xl md:text-6xl font-bold text-gray-900 dark:text-white drop-shadow-md"
              >
                Nutrition Tracker
              </h1>
            </div>
            <p class="text-xl text-gray-600 dark:text-gray-400 mb-8">
              Sua jornada para uma vida mais saudável começa aqui. Monitore calorias, planeje
              refeições e alcance seus objetivos.
            </p>

            <!-- Botões CTA -->
            <div class="flex flex-wrap gap-4">
              <std-button routerLink="/register" color="blue" size="lg">
                Começar grátis
              </std-button>
              <std-button routerLink="/login" color="gray" variant="outline" size="lg">
                Já tenho conta
              </std-button>
            </div>

            <!-- Stats -->
            <div class="flex gap-8 mt-12">
              <app-stat-item value="+50k" label="Usuários ativos" color="blue" />
              <app-stat-item value="+1M" label="Refeições registradas" color="green" />
              <app-stat-item value="+100k" label="Metas alcançadas" color="purple" />
            </div>
          </div>

          <!-- Imagem/Ilustração -->
          <div class="relative hidden md:block">
            <div class="relative z-10">
              <div
                class="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-6 transform rotate-3 hover:rotate-0 transition-transform"
              >
                <div class="flex items-center gap-4 mb-4">
                  <div
                    class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-2xl"
                  >
                    📊
                  </div>
                  <div>
                    <div class="font-semibold text-gray-900 dark:text-white">Progresso Hoje</div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">1.850 / 2.200 kcal</div>
                  </div>
                </div>
                <div class="w-full bg-gray-200 dark:bg-dark-hover rounded-full h-2 mb-4">
                  <div
                    class="bg-blue-600 dark:bg-blue-400 h-2 rounded-full"
                    style="width: 84%"
                  ></div>
                </div>
                <div class="grid grid-cols-3 gap-2 text-center text-sm">
                  <div class="p-2 bg-gray-50 dark:bg-dark-hover rounded">
                    <div class="font-semibold text-gray-900 dark:text-white">85g</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">Proteínas</div>
                  </div>
                  <div class="p-2 bg-gray-50 dark:bg-dark-hover rounded">
                    <div class="font-semibold text-gray-900 dark:text-white">200g</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">Carbs</div>
                  </div>
                  <div class="p-2 bg-gray-50 dark:bg-dark-hover rounded">
                    <div class="font-semibold text-gray-900 dark:text-white">50g</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">Gorduras</div>
                  </div>
                </div>
              </div>
            </div>
            <!-- Decorative background -->
            <div
              class="absolute -top-4 -right-4 w-72 h-72 bg-blue-200 dark:bg-blue-900/20 rounded-full blur-3xl opacity-30"
            ></div>
          </div>
        </div>
      </app-container>
    </section>
  `,
})
export class HeroSectionComponent {}
