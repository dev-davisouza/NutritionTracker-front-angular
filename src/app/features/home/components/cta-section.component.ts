import { Component } from '@angular/core';
import { StdButtonComponent } from '@/app/shared/components/Button/Button.component';
import { ContainerComponent } from '@/app/shared/components/Container/container.component';

@Component({
  selector: 'app-cta-section',
  standalone: true,
  imports: [StdButtonComponent, ContainerComponent],
  template: `
    <section
      class="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900"
    >
      <app-container customClass="text-center">
        <h2 class="text-3xl md:text-4xl font-bold text-white mb-4">
          Pronto para começar sua jornada?
        </h2>
        <p class="text-xl text-blue-100 mb-8">
          Junte-se a milhares de pessoas que já transformaram suas vidas
        </p>

        <std-button routerLink="/register" color="white" size="lg">
          Criar minha conta grátis
        </std-button>

        <p class="text-sm text-blue-200 mt-4">
          Não requer cartão de crédito · Cancele quando quiser
        </p>
      </app-container>
    </section>
  `,
})
export class CtaSectionComponent {}
