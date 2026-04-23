import { CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  return true;
};

// src/app/core/guards/auth.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(): boolean | UrlTree {
    // canActivate() retorna true (deja pasar) o false/UrlTree (bloquea y redirige)

    if (this.authService.isLoggedIn) {
      return true;  // Usuario logueado → puede acceder al dashboard
    }

    // No logueado → redirige al login
    // createUrlTree() crea una redirección de forma segura
    return this.router.createUrlTree(['/auth/login']);
  }
}