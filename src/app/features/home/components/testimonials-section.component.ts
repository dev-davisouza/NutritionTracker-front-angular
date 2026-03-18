import { Component } from '@angular/core';
import { TestimonialCardComponent } from '@/app/shared/components/TestimonialCard/testimonial-card.component';
import { ContainerComponent } from '@/app/shared/components/Container/container.component';

@Component({
  selector: 'app-testimonials-section',
  standalone: true,
  imports: [TestimonialCardComponent, ContainerComponent],
  template: `
    <section class="py-20 bg-gray-50 dark:bg-dark-bg">
      <app-container>
        <h2
          class="text-5xl md:text-5xl font-bold text-center text-gray-900 dark:text-white mb-4"
          style="text-shadow: 0 4px 8px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06);"
        >
          Histórias de Sucesso
        </h2>
        <p class="text-xl text-gray-600 dark:text-gray-300 text-center mb-16">
          Descubra como as pessoas estão transformando suas vidas
        </p>

        <div class="grid md:grid-cols-2 gap-8">
          <app-testimonial-card
            testimonial="Eu perdi peso puramente contando calorias. Com o jejum intermitente (16:8), eu consegui alcançar meu objetivo calórico e não precisei evitar determinados alimentos. Coloco bastante atenção em quanto líquido estou bebendo e integrei muita atividade física."
            name="Renata"
            location="Espanha"
            initial="R"
            color="blue"
          />

          <app-testimonial-card
            testimonial="Eu não só queria me ajudar, mas também dar suporte ao novo estilo de vida saudável da minha mulher. Juntos, nós eliminamos completamente o açúcar, a farinha branca e os alimentos ultraprocessados."
            name="Christopher"
            location="Alemanha"
            initial="C"
            color="green"
          />
        </div>
      </app-container>
    </section>
  `,
})
export class TestimonialsSectionComponent {}
