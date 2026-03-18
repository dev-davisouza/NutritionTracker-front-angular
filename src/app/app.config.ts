import { ApplicationConfig, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { ThemeService } from './core/services/theme.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        jwtInterceptor, // ✅ Adiciona token JWT
        errorInterceptor, // ✅ Trata erros globalmente
        loadingInterceptor, // ✅ Controle de loading
      ]),
    ),
    {
      provide: 'APP_INITIALIZER',
      useFactory: () => {
        const themeService = inject(ThemeService);
        return () => {
          // Força a inicialização do tema ao iniciar a aplicação
          return themeService;
        };
      },
      multi: true,
    },
  ],
};
