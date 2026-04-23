// src/app/shared/models/auth.model.ts

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface AuthResponse {
    message: string;
    user: import('./user.model').User;
    tokens: AuthTokens;
}

// Respuesta genérica de la API para tipar cualquier endpoint
export interface ApiResponse<T> {
    message?: string;
    data?: T;
    errors?: Record<string, string[]>;
}