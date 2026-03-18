import { Component } from '@angular/core';
import { FeatureCardComponent } from '@/app/shared/components/FeatureCard/feature-card.component';
import { ContainerComponent } from '@/app/shared/components/Container/container.component';

@Component({
  selector: 'app-features-section',
  standalone: true,
  imports: [FeatureCardComponent, ContainerComponent],
  template: `
    <section class="py-20 bg-white dark:bg-dark-card">
      <app-container>
        <h2 class="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-4">
          Crie seu plano personalizado em minutos
        </h2>
        <p class="text-xl text-gray-600 dark:text-gray-300 text-center mb-16 max-w-3xl mx-auto">
          Comece como está, mantenha a consistência, colha os frutos
        </p>

        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <app-feature-card
            icon="📸"
            title="Monitor por IA"
            description="Informações nutricionais em segundos com foto, código de barras ou registro manual"
            color="blue"
          />

          <app-feature-card
            icon="⏰"
            title="Jejum Intermitente"
            description="Simplifique com planos 16:8, 5:2 e 6:1 ou crie o seu"
            color="purple"
          />

          <app-feature-card
            icon="📖"
            title="Receitas Personalizadas"
            description="Explore receitas fáceis baseadas nos seus objetivos"
            color="green"
          />

          <app-feature-card
            icon="⌚"
            title="Sincronização"
            description="Conecte seu fitness tracker e registre atividades automaticamente"
            color="orange"
          />
        </div>
      </app-container>
    </section>
  `,
})
export class FeaturesSectionComponent {}
