// src/app/shared/base/base-form.component.ts

import { Component, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';

@Component({
    template: ''
    // template vacío porque esta clase NO tiene vista propia.
    // Es una clase abstracta de Angular: existe para ser heredada, no para renderizarse.
})
export abstract class BaseFormComponent implements OnDestroy {
    // abstract: esta clase no se puede instanciar directamente.
    // Los componentes hijos DEBEN implementar los métodos abstractos.

    // Propiedades compartidas que todos los formularios necesitan:
    isLoading = false;     // Para mostrar/ocultar el spinner
    errorMessage = '';     // Para mostrar errores del servidor
    successMessage = '';   // Para mostrar confirmaciones

    // Subject para manejar la desuscripción limpia de Observables.
    // Cuando el componente se destruye, emitimos un valor aquí
    // para que todos los Observables suscritos se cancelen automáticamente.
    // Esto previene memory leaks.
    protected destroy$ = new Subject<void>();

    // Cada componente hijo define su propio FormGroup
    abstract form: FormGroup;

    // Cada componente hijo implementa su propio submit
    abstract onSubmit(): void;

    // ── Métodos compartidos que todos los formularios usan ──────────────────

    isFieldInvalid(fieldName: string): boolean {
        const field = this.form.get(fieldName);
        // Mostramos error solo si:
        // 1. El campo tiene error (invalid)
        // 2. El usuario ya lo tocó (touched) o intentó enviar (dirty)
        // Así no mostramos errores al cargar el formulario por primera vez
        return !!(field && field.invalid && (field.dirty || field.touched));
    }

    getFieldError(fieldName: string): string {
        const field = this.form.get(fieldName);
        if (!field || !field.errors) return '';

        // Angular guarda los errores como un objeto: { required: true, minlength: {...} }
        // Aquí los convertimos a mensajes legibles para el usuario
        if (field.errors['required']) return 'Este campo es obligatorio.';
        if (field.errors['email']) return 'Ingresa un email válido.';
        if (field.errors['minlength']) {
            const min = field.errors['minlength'].requiredLength;
            return `Mínimo ${min} caracteres.`;
        }
        if (field.errors['maxlength']) {
            const max = field.errors['maxlength'].requiredLength;
            return `Máximo ${max} caracteres.`;
        }
        if (field.errors['pattern']) return 'Formato inválido.';

        return 'Campo inválido.';
    }

    setLoading(state: boolean): void {
        this.isLoading = state;
    }

    setError(message: string): void {
        this.errorMessage = message;
        this.successMessage = '';
        this.isLoading = false;
    }

    setSuccess(message: string): void {
        this.successMessage = message;
        this.errorMessage = '';
        this.isLoading = false;
    }

    clearMessages(): void {
        this.errorMessage = '';
        this.successMessage = '';
    }

    // OnDestroy: Angular llama a este método cuando el componente se destruye
    ngOnDestroy(): void {
        this.destroy$.next();    // Emite señal de "destruir"
        this.destroy$.complete(); // Cierra el Subject permanentemente
        // Todos los operadores takeUntil(this.destroy$) en los hijos
        // cancelarán sus suscripciones al recibir esta señal.
    }
}