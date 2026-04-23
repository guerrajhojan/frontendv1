// src/app/core/services/auth.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginCredentials, AuthResponse, AuthTokens } from '../../shared/models/auth.model';
import { User, CreateUserPayload } from '../../shared/models/user.model';

@Injectable({
    providedIn: 'root'
    // providedIn: 'root' significa que Angular crea UNA SOLA instancia de este
    // servicio para toda la aplicación (patrón Singleton).
    // Si lo pusieras en un módulo específico, solo ese módulo lo compartiría.
})
export class AuthService {

    private readonly apiUrl = environment.apiUrl;

    // BehaviorSubject: un Observable especial que:
    // 1. Recuerda su último valor (a diferencia de Subject normal)
    // 2. Cualquier componente puede suscribirse y recibir el valor actual
    // 3. Cuando cambia, notifica a TODOS los suscriptores automáticamente
    //
    // Lo usamos para que la navbar, los guards y cualquier componente
    // sepan si el usuario está logueado en tiempo real.
    private currentUserSubject = new BehaviorSubject<User | null>(
        this.getUserFromStorage()  // Al iniciar, intenta recuperar el usuario del localStorage
    );

    // Exponemos el Subject como Observable (solo lectura para el exterior)
    // Los componentes pueden suscribirse pero no pueden emitir nuevos valores
    currentUser$ = this.currentUserSubject.asObservable();

    constructor(
        private http: HttpClient,
        private router: Router
        // Angular inyecta HttpClient y Router automáticamente.
        // Principio D de SOLID: dependemos de abstracciones, no de implementaciones.
    ) { }

    // ── Getters ────────────────────────────────────────────────────────────────

    get currentUser(): User | null {
        return this.currentUserSubject.value;
        // .value en un BehaviorSubject da el valor actual sin necesidad de suscribirse
    }

    get isLoggedIn(): boolean {
        return !!this.getAccessToken() && !!this.currentUser;
        // !! convierte cualquier valor a booleano
        // Si hay token Y hay usuario → true. Si falta alguno → false.
    }

    // ── Métodos de autenticación ───────────────────────────────────────────────

    login(credentials: LoginCredentials): Observable<AuthTokens> {
        return this.http.post<AuthTokens>(
            `${this.apiUrl}/auth/login/`,
            credentials
        ).pipe(
            // pipe() encadena operadores de RxJS que transforman el Observable
            tap(tokens => {
                // tap() ejecuta un efecto secundario SIN modificar el valor del Observable.
                // Aquí guardamos los tokens al recibir la respuesta exitosa.
                this.saveTokens(tokens);
                this.loadCurrentUser().subscribe();
                // Cargamos el perfil del usuario después de guardar los tokens
            })
        );
    }

    register(payload: CreateUserPayload): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/auth/register/`,
            payload
        ).pipe(
            tap(response => {
                this.saveTokens(response.tokens);
                this.currentUserSubject.next(response.user);
                // .next() emite un nuevo valor: notifica a todos los suscriptores
                // que ahora hay un usuario logueado
            })
        );
    }

    loadCurrentUser(): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/auth/profile/`).pipe(
            tap(user => {
                this.currentUserSubject.next(user);
                localStorage.setItem('current_user', JSON.stringify(user));
            })
        );
    }

    logout(): void {
        // Limpiamos todo del localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('current_user');

        // Emitimos null: todos los suscriptores saben que no hay usuario
        this.currentUserSubject.next(null);

        // Redirigimos al login
        this.router.navigate(['/auth/login']);
    }

    // ── Manejo de tokens ───────────────────────────────────────────────────────

    getAccessToken(): string | null {
        return localStorage.getItem('access_token');
    }

    getRefreshToken(): string | null {
        return localStorage.getItem('refresh_token');
    }

    refreshToken(): Observable<AuthTokens> {
        const refresh = this.getRefreshToken();
        return this.http.post<AuthTokens>(
            `${this.apiUrl}/auth/token/refresh/`,
            { refresh }
        ).pipe(
            tap(tokens => this.saveTokens(tokens))
        );
    }

    // ── Métodos privados ───────────────────────────────────────────────────────

    private saveTokens(tokens: AuthTokens): void {
        localStorage.setItem('access_token', tokens.access);
        localStorage.setItem('refresh_token', tokens.refresh);
    }

    private getUserFromStorage(): User | null {
        const user = localStorage.getItem('current_user');
        // Si el usuario recarga la página, recuperamos su sesión del localStorage.
        // Sin esto, cada recarga cerraría la sesión.
        return user ? JSON.parse(user) : null;
    }
}