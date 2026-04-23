// src/app/app-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
    // pathMatch: 'full': solo redirige si la URL es EXACTAMENTE '/'
    // Sin esto, '' matchearía cualquier URL
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule),
    // loadChildren con import() dinámico = LAZY LOADING
    // El código de AuthModule NO se descarga al abrir la app.
    // Solo se descarga cuando el usuario navega a /auth/...
    // Esto hace que la app inicial cargue mucho más rápido.
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule),
    canActivate: [AuthGuard],
    // canActivate: antes de entrar a /dashboard/..., Angular ejecuta AuthGuard.canActivate()
    // Si retorna false o UrlTree, bloquea la navegación.
  },
  {
    path: '**',
    redirectTo: '/auth/login'
    // '**' = ruta comodín: cualquier URL que no matchee nada → login
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  // forRoot(): configura el router para el módulo RAÍZ (solo se usa una vez)
  // En módulos hijos usarías forChild()
  exports: [RouterModule]
})
export class AppRoutingModule { }