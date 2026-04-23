import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};

// src/app/core/interceptors/jwt.interceptor.ts

import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  // Estas variables manejan el "refresh en cola":
  // Si múltiples peticiones fallan a la vez, no queremos hacer
  // múltiples refreshes simultáneos. Lo hacemos una sola vez.
  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private authService: AuthService) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    // Agregamos el token a la request si existe
    const token = this.authService.getAccessToken();
    if (token) {
      request = this.addToken(request, token);
    }

    return next.handle(request).pipe(
      // next.handle() pasa la request al siguiente eslabón (el servidor)
      catchError(error => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          // 401 = No autorizado = el token expiró
          // En lugar de cerrar sesión, intentamos refrescarlo
          return this.handle401Error(request, next);
        }
        return throwError(() => error);
      })
    );
  }

  private addToken(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
    // clone() crea una copia de la request con las modificaciones.
    // Las HttpRequest son INMUTABLES por diseño — no puedes modificarlas directamente.
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
        // Django busca exactamente este header: "Authorization: Bearer eyJ..."
      }
    });
  }

  private handle401Error(request: HttpRequest<unknown>, next: HttpHandler) {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.authService.refreshToken().pipe(
        switchMap(tokens => {
          this.isRefreshing = false;
          this.refreshTokenSubject.next(tokens.access);
          // Reintentamos la petición original con el nuevo token
          return next.handle(this.addToken(request, tokens.access));
        }),
        catchError(err => {
          // Si el refresh también falla, cerramos sesión definitivamente
          this.isRefreshing = false;
          this.authService.logout();
          return throwError(() => err);
        })
      );
    }

    // Si ya hay un refresh en proceso, esperamos a que termine
    // y luego reintentamos con el nuevo token
    return this.refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token => next.handle(this.addToken(request, token!)))
    );
  }
}