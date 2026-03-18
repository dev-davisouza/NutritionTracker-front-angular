import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Rotas públicas (sem guard)
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },

  // Rotas protegidas (com guard)

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    canActivate: [authGuard], // ✅ Protegida!
  },

  // Foods pathes
  {
    path: 'foods',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/foods/food-list/food-list.component').then((m) => m.FoodListComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./features/foods/food-form/food-form.component').then((m) => m.FoodFormComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./features/foods/food-form/food-form.component').then((m) => m.FoodFormComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
    ],
  },

  // Meals pathes
  {
    path: 'meals',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/meals/meal-list/meal-list.component').then((m) => m.MealListComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./features/meals/meal-form/meal-form.component').then((m) => m.MealFormComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./features/meals/meal-form/meal-form.component').then((m) => m.MealFormComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
    ],
  },

  // Progress pathes
  {
    path: 'progress',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/progress/progress.component').then((m) => m.ProgressComponent),
        canActivate: [authGuard], // ✅ Protegida!
      },
      {
        path: 'logs',
        loadComponent: () =>
          import('./features/progress/log-list/logs.component').then((m) => m.LogsComponent),
        canActivate: [authGuard],
      },
      {
        path: 'logs/new',
        loadComponent: () =>
          import('./features/progress/log-form/log-form.component').then((m) => m.LogFormComponent),
        canActivate: [authGuard],
      },
      {
        path: 'logs/:id/edit',
        loadComponent: () =>
          import('./features/progress/log-form/log-form.component').then((m) => m.LogFormComponent),
        canActivate: [authGuard],
      },
      {
        path: 'goals/new',
        loadComponent: () =>
          import('./features/progress/goal-form/goal-form.component').then(
            (m) => m.GoalFormComponent,
          ),
        canActivate: [authGuard],
      },
      {
        path: 'goals/:id/edit',
        loadComponent: () =>
          import('./features/progress/goal-form/goal-form.component').then(
            (m) => m.GoalFormComponent,
          ),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./features/profile/profile.component').then((m) => m.ProfileComponent),
    canActivate: [authGuard], // ✅ Protegida!
  },
  // Rota de admin (role guard)
  /*

  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin.component').then((m) => m.AdminComponent),
    canActivate: [authGuard, roleGuard],
    data: { expectedRole: 'ADMIN' }, // Só ADMIN pode acessar
  },

  // Redirects
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' },
   */
];
