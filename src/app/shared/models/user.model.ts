// src/app/shared/models/user.model.ts

export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    phone: string | null;
    is_verified: boolean;
    created_at: string;
}

// Interfaz para crear/editar un usuario (sin los campos readonly)
export interface CreateUserPayload {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name: string;
    last_name: string;
    phone?: string;   // El ? significa que es opcional
}

export interface UpdateUserPayload {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
}