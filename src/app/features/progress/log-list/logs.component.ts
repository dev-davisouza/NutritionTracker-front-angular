// src/app/features/progress/log-list/logs.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProgressService } from '@/app/core/services/api/progress.service';
import { LoadingService } from '@/app/core/services/loading.service';
import { ToastService } from '@/app/core/services/toast.service';
import { DailyLogDTO } from '@/app/shared/models/progress.interface';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StdButtonComponent],
  template: `
    <div class="min-h-screen bg-light-bg dark:bg-dark-bg transition-colors">
      <!-- Header -->
      <div class="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 dark:text-white">📋 Histórico de Peso</h1>
              <p class="text-gray-600 dark:text-gray-400 mt-1">
                Acompanhe todos os seus registros de peso
              </p>
            </div>

            <std-button routerLink="/progress/logs/new" color="blue" size="md">
              + Novo Registro
            </std-button>
          </div>
        </div>
      </div>

      <!-- Conteúdo -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Filtros -->
        <div class="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Período:</span>
            <select
              [(ngModel)]="selectedPeriod"
              (change)="filterLogs()"
              class="rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-white px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todos</option>
              <option value="month">Último mês</option>
              <option value="3months">Últimos 3 meses</option>
              <option value="6months">Últimos 6 meses</option>
              <option value="year">Último ano</option>
            </select>
          </div>

          <div class="text-sm text-gray-500 dark:text-gray-400">
            Total: {{ filteredLogs.length }} registros
          </div>
        </div>

        <!-- Estado de loading -->
        @if (loadingService.isLoading()) {
          <div class="flex justify-center items-center py-16">
            <div
              class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"
            ></div>
          </div>
        } @else {
          <!-- Tabela de logs -->
          @if (filteredLogs.length > 0) {
            <div class="bg-white dark:bg-dark-card rounded-xl shadow-md overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead class="bg-gray-50 dark:bg-dark-hover">
                    <tr>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Data
                      </th>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Peso (kg)
                      </th>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Variação
                      </th>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        IMC
                      </th>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Água (ml)
                      </th>
                      <th
                        class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Observações
                      </th>
                      <th
                        class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-200 dark:divide-dark-border">
                    @for (log of filteredLogs; track log.id) {
                      <tr class="hover:bg-gray-50 dark:hover:bg-dark-hover transition">
                        <td
                          class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white"
                        >
                          {{ log.logDate | date: 'dd/MM/yyyy' }}
                        </td>
                        <td
                          class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
                        >
                          {{ log.weight }} kg
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm">
                          @if (getWeightChange(log) !== 0) {
                            <span
                              [class.text-green-600]="getWeightChange(log) < 0"
                              [class.text-red-600]="getWeightChange(log) > 0"
                              class="flex items-center gap-1"
                            >
                              {{ getWeightChange(log) > 0 ? '▲' : '▼' }}
                              {{ Math.abs(getWeightChange(log)) }} kg
                            </span>
                          } @else {
                            <span class="text-gray-400">—</span>
                          }
                        </td>
                        <td
                          class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400"
                        >
                          @if (userHeight) {
                            {{ calculateBMI(log.weight) | number: '1.1' }}
                          } @else {
                            —
                          }
                        </td>
                        <td
                          class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400"
                        >
                          {{ log.waterIntake || 0 }}
                        </td>
                        <td
                          class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate"
                        >
                          {{ log.notes || '—' }}
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <button
                            (click)="editLog(log)"
                            class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mr-3"
                          >
                            Editar
                          </button>
                          <button
                            (click)="deleteLog(log)"
                            class="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Estatísticas -->
            <div class="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div class="bg-white dark:bg-dark-card rounded-lg p-4 shadow">
                <div class="text-sm text-gray-500 dark:text-gray-400">Peso médio</div>
                <div class="text-2xl font-bold text-gray-900 dark:text-white">
                  {{ calculateAverageWeight() | number: '1.1' }} kg
                </div>
              </div>
              <div class="bg-white dark:bg-dark-card rounded-lg p-4 shadow">
                <div class="text-sm text-gray-500 dark:text-gray-400">Menor peso</div>
                <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                  {{ minWeight }} kg
                </div>
              </div>
              <div class="bg-white dark:bg-dark-card rounded-lg p-4 shadow">
                <div class="text-sm text-gray-500 dark:text-gray-400">Maior peso</div>
                <div class="text-2xl font-bold text-red-600 dark:text-red-400">
                  {{ maxWeight }} kg
                </div>
              </div>
              <div class="bg-white dark:bg-dark-card rounded-lg p-4 shadow">
                <div class="text-sm text-gray-500 dark:text-gray-400">Total variação</div>
                <div
                  class="text-2xl font-bold"
                  [class.text-green-600]="totalWeightChange < 0"
                  [class.text-red-600]="totalWeightChange > 0"
                >
                  {{ totalWeightChange > 0 ? '+' : '' }}{{ totalWeightChange | number: '1.1' }} kg
                </div>
              </div>
            </div>
          } @else {
            <div class="text-center py-16 bg-white dark:bg-dark-card rounded-xl">
              <div class="text-6xl mb-4">📊</div>
              <p class="text-gray-500 dark:text-gray-400 text-lg mb-3">
                Nenhum registro encontrado
              </p>
              <p class="text-gray-400 dark:text-gray-500 text-sm mb-6">
                Comece registrando seu primeiro peso
              </p>
              <std-button routerLink="/progress/logs/new" color="blue" size="md">
                Registrar peso
              </std-button>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class LogsComponent implements OnInit {
  private progressService = inject(ProgressService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  protected loadingService = inject(LoadingService);
  protected Math = Math;

  logs: DailyLogDTO[] = [];
  filteredLogs: DailyLogDTO[] = [];
  selectedPeriod: 'all' | 'month' | '3months' | '6months' | 'year' = 'all';

  userHeight: number | null = null;

  minWeight = 0;
  maxWeight = 0;
  totalWeightChange = 0;

  ngOnInit(): void {
    this.loadLogs();
    this.loadUserData();
  }

  loadLogs(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
      this.toastService.error('Usuário não autenticado');
      return;
    }

    this.progressService.getDailyLogsByUserId(user.id).subscribe({
      next: (logs) => {
        this.logs = logs.sort(
          (a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime(),
        );
        this.filterLogs();
        this.calculateStats();
      },
      error: (error) => {
        console.error('Erro ao carregar logs:', error);
        this.toastService.error('Erro ao carregar histórico');
      },
    });
  }

  loadUserData(): void {
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      this.userHeight = user.height || null;
    }
  }

  filterLogs(): void {
    if (this.selectedPeriod === 'all') {
      this.filteredLogs = [...this.logs];
      return;
    }

    const now = new Date();
    const cutoffDate = new Date();

    switch (this.selectedPeriod) {
      case 'month':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3months':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case 'year':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    this.filteredLogs = this.logs.filter((log) => new Date(log.logDate) >= cutoffDate);
  }

  calculateStats(): void {
    if (this.filteredLogs.length === 0) {
      this.minWeight = 0;
      this.maxWeight = 0;
      this.totalWeightChange = 0;
      return;
    }

    const weights = this.filteredLogs.map((l) => l.weight);
    this.minWeight = Math.min(...weights);
    this.maxWeight = Math.max(...weights);

    if (this.filteredLogs.length > 1) {
      const firstLog = this.filteredLogs[this.filteredLogs.length - 1];
      const lastLog = this.filteredLogs[0];
      this.totalWeightChange = lastLog.weight - firstLog.weight;
    } else {
      this.totalWeightChange = 0;
    }
  }

  calculateAverageWeight(): number {
    if (this.filteredLogs.length === 0) return 0;
    const sum = this.filteredLogs.reduce((acc, log) => acc + log.weight, 0);
    return sum / this.filteredLogs.length;
  }

  calculateBMI(weight: number): number {
    if (!this.userHeight) return 0;
    const heightInMeters = this.userHeight / 100;
    return weight / (heightInMeters * heightInMeters);
  }

  getWeightChange(log: DailyLogDTO): number {
    const index = this.filteredLogs.findIndex((l) => l.id === log.id);
    if (index === this.filteredLogs.length - 1) return 0;
    const previousLog = this.filteredLogs[index + 1];
    return Number((log.weight - previousLog.weight).toFixed(1));
  }

  editLog(log: DailyLogDTO): void {
    this.router.navigate(['/progress/logs', log.id, 'edit']);
  }

  deleteLog(log: DailyLogDTO): void {
    if (confirm(`Tem certeza que deseja excluir o registro de ${log.logDate}?`)) {
      this.progressService.deleteDailyLog(log.id).subscribe({
        next: () => {
          this.toastService.success('Registro excluído com sucesso');
          this.loadLogs();
        },
        error: (error) => {
          console.error('Erro ao excluir registro:', error);
          this.toastService.error('Erro ao excluir registro');
        },
      });
    }
  }
}
