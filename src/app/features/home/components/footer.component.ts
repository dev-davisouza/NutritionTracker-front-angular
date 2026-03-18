import { Component } from '@angular/core';
import { ContainerComponent } from '@/app/shared/components/Container/container.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [ContainerComponent],
  template: `
    <footer class="bg-gray-900 dark:bg-black text-white py-12">
      <app-container>
        <div class="grid md:grid-cols-4 gap-8">
          <div>
            <div class="flex items-center gap-2 text-xl font-bold mb-4">
              <span>🍎</span>
              <span>Nutrition Tracker</span>
            </div>
            <p class="text-gray-400 text-sm">Sua jornada saudável começa aqui</p>
          </div>

          <div>
            <h4 class="font-semibold mb-4">Produto</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li><a href="#" class="hover:text-white transition">Recursos</a></li>
              <li><a href="#" class="hover:text-white transition">Preços</a></li>
              <li><a href="#" class="hover:text-white transition">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 class="font-semibold mb-4">Legal</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li><a href="#" class="hover:text-white transition">Termos</a></li>
              <li><a href="#" class="hover:text-white transition">Privacidade</a></li>
              <li><a href="#" class="hover:text-white transition">Cookies</a></li>
            </ul>
          </div>

          <div>
            <h4 class="font-semibold mb-4">Contato</h4>
            <ul class="space-y-2 text-sm text-gray-400">
              <li>suporte&#64;nutritiontracker.com</li>
              <li>São Paulo, SP</li>
            </ul>
          </div>
        </div>

        <div class="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          © 2026 Nutrition Tracker. Todos os direitos reservados.
        </div>
      </app-container>
    </footer>
  `,
})
export class FooterComponent {}
