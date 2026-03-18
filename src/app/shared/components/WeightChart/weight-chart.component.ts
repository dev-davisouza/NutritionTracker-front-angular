// src/app/shared/components/WeightChart/weight-chart.component.ts
import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DailyLogDTO } from '@/app/shared/models/progress.interface';
import { StdButtonComponent } from '../Button/Button.component';

export interface WeightChartData {
  id: number;
  weight: number;
  logDate: string | Date;
  totalCaloriesConsumed?: number;
}

export type ChartPeriod = 'week' | 'month' | '3months' | 'all';

@Component({
  selector: 'app-weight-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StdButtonComponent],
  template: `
    <div
      class="bg-white dark:bg-dark-card rounded-xl shadow-md p-6 border border-gray-100 dark:border-dark-border"
    >
      <!-- Cabeçalho com título e seletor de período -->
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">
          {{ title }}
        </h2>

        @if (showPeriodSelector) {
          <select
            title="Selecionar período"
            [(ngModel)]="selectedPeriod"
            (change)="onPeriodChange()"
            class="rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-white px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="week">Última Semana</option>
            <option value="month">Último Mês</option>
            <option value="3months">Últimos 3 Meses</option>
            @if (showAllOption) {
              <option value="all">Todos</option>
            }
          </select>
        }
      </div>

      <!-- Estado de loading -->
      @if (isLoading) {
        <div class="h-64 flex items-center justify-center">
          <div
            class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"
          ></div>
        </div>
      } @else {
        <!-- Gráfico de barras -->
        @if (displayedData.length > 0) {
          <div class="h-64 flex items-end justify-between gap-2">
            @for (item of displayedData; track item.id) {
              <div class="flex-1 flex flex-col items-center group">
                <div class="relative w-full">
                  <!-- Barra do gráfico -->
                  <div
                    class="w-full bg-blue-500 dark:bg-blue-400 rounded-t-lg transition-all group-hover:bg-blue-600 dark:group-hover:bg-blue-500 cursor-pointer"
                    [style.height.px]="getBarHeight(item.weight)"
                  ></div>

                  <!-- Tooltip -->
                  <div
                    class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs rounded px-2 py-1 whitespace-nowrap z-10 shadow-lg"
                  >
                    <div class="font-semibold">{{ item.weight }} kg</div>
                    @if (showCalories && item.totalCaloriesConsumed) {
                      <div class="text-gray-300 dark:text-gray-600">
                        {{ item.totalCaloriesConsumed }} kcal
                      </div>
                    }
                    <div class="text-gray-400 dark:text-gray-500 text-[10px]">
                      {{ formatTooltipDate(item.logDate) }}
                    </div>
                  </div>
                </div>

                <!-- Label da data -->
                <span class="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {{ formatDateLabel(item.logDate) }}
                </span>
              </div>
            }
          </div>

          <!-- Estatísticas rápidas -->
          @if (showStats) {
            <div
              class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-gray-200 dark:border-dark-border"
            >
              <div class="text-center">
                <div class="text-sm text-gray-500 dark:text-gray-400">Média</div>
                <div class="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {{ averageWeight | number: '1.1' }} kg
                </div>
              </div>
              <div class="text-center">
                <div class="text-sm text-gray-500 dark:text-gray-400">Mínimo</div>
                <div class="text-lg font-bold text-green-600 dark:text-green-400">
                  {{ minWeight | number: '1.1' }} kg
                </div>
              </div>
              <div class="text-center">
                <div class="text-sm text-gray-500 dark:text-gray-400">Máximo</div>
                <div class="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {{ maxWeight | number: '1.1' }} kg
                </div>
              </div>
              <div class="text-center">
                <div class="text-sm text-gray-500 dark:text-gray-400">Variação</div>
                <div
                  class="text-lg font-bold"
                  [class.text-green-600]="weightChange < 0"
                  [class.text-red-600]="weightChange > 0"
                >
                  {{ weightChange > 0 ? '+' : '' }}{{ weightChange | number: '1.1' }} kg
                </div>
              </div>
            </div>
          }
        } @else {
          <!-- Estado vazio -->
          <div class="text-center py-12">
            <div class="text-5xl mb-4 opacity-50">📊</div>
            <p class="text-gray-500 dark:text-gray-400 mb-4">
              {{ emptyMessage }}
            </p>
            @if (showAddButton && addButtonLink) {
              <std-button [routerLink]="addButtonLink" color="blue" size="sm">
                {{ addButtonText }}
              </std-button>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      /* Animação suave para as barras */
      .bg-blue-500 {
        transition: height 0.3s ease-in-out;
      }

      /* Tooltip styling */
      .group:hover .group-hover\\:block {
        animation: fadeIn 0.2s ease-in-out;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(5px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `,
  ],
})
export class WeightChartComponent implements OnInit, OnChanges {
  @Input() data: WeightChartData[] = [];
  @Input() title = 'Evolução do Peso';
  @Input() height = 256; // Altura em pixels (default: 64 * 4 = 256px)
  @Input() minBarHeight = 30;
  @Input() maxBarHeight = 200;
  @Input() showPeriodSelector = true;
  @Input() showStats = true;
  @Input() showCalories = false;
  @Input() showAllOption = false;
  @Input() showAddButton = true;
  @Input() addButtonLink = '/progress/logs/new';
  @Input() addButtonText = 'Registrar Peso';
  @Input() emptyMessage = 'Nenhum registro de peso encontrado';
  @Input() isLoading = false;

  // Período padrão pode ser configurado
  @Input() defaultPeriod: ChartPeriod = 'week';
  @Input() dateFormat: 'dd/MM' | 'dd/MM/yyyy' = 'dd/MM';

  @Output() periodChange = new EventEmitter<ChartPeriod>();

  selectedPeriod: ChartPeriod = 'week';
  displayedData: WeightChartData[] = [];

  averageWeight = 0;
  minWeight = 0;
  maxWeight = 0;
  weightChange = 0;

  ngOnInit(): void {
    this.selectedPeriod = this.defaultPeriod;
    this.updateDisplayedData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['selectedPeriod']) {
      this.updateDisplayedData();
    }
  }

  onPeriodChange(): void {
    this.updateDisplayedData();
    this.periodChange.emit(this.selectedPeriod);
  }

  private updateDisplayedData(): void {
    if (!this.data || this.data.length === 0) {
      this.displayedData = [];
      this.resetStats();
      return;
    }

    // Ordenar por data (mais antigo primeiro para o gráfico)
    const sortedData = [...this.data].sort(
      (a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime(),
    );

    // Filtrar por período
    const filtered = this.filterByPeriod(sortedData);
    this.displayedData = filtered;

    // Calcular estatísticas
    this.calculateStats(filtered);
  }

  private filterByPeriod(data: WeightChartData[]): WeightChartData[] {
    if (this.selectedPeriod === 'all' || !this.selectedPeriod) {
      return data;
    }

    const now = new Date();
    const cutoffDate = new Date();

    switch (this.selectedPeriod) {
      case 'week':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3months':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
    }

    return data.filter((item) => new Date(item.logDate) >= cutoffDate);
  }

  private calculateStats(data: WeightChartData[]): void {
    if (data.length === 0) {
      this.resetStats();
      return;
    }

    const weights = data.map((item) => item.weight);
    this.averageWeight = weights.reduce((a, b) => a + b, 0) / weights.length;
    this.minWeight = Math.min(...weights);
    this.maxWeight = Math.max(...weights);

    if (data.length > 1) {
      const firstWeight = data[0].weight;
      const lastWeight = data[data.length - 1].weight;
      this.weightChange = lastWeight - firstWeight;
    } else {
      this.weightChange = 0;
    }
  }

  private resetStats(): void {
    this.averageWeight = 0;
    this.minWeight = 0;
    this.maxWeight = 0;
    this.weightChange = 0;
  }

  getBarHeight(weight: number): number {
    if (this.displayedData.length === 0) return this.minBarHeight;

    const weights = this.displayedData.map((item) => item.weight);
    const max = Math.max(...weights, this.maxWeight || 100);
    const min = Math.min(...weights, this.minWeight || 50);
    const range = max - min;

    // Evitar divisão por zero
    if (range === 0) return this.maxBarHeight / 2;

    return this.minBarHeight + ((weight - min) / range) * (this.maxBarHeight - this.minBarHeight);
  }

  formatDateLabel(date: string | Date): string {
    const d = new Date(date);
    if (this.dateFormat === 'dd/MM') {
      return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
        .toString()
        .padStart(2, '0')}`;
    }
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${d.getFullYear()}`;
  }

  formatTooltipDate(date: string | Date): string {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
}
