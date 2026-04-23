
// src/app/auth/login/login.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntil } from 'rxjs/operators';

import { BaseFormComponent } from '../../shared/base/base-form.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login extends BaseFormComponent implements OnInit {
  // extends BaseFormComponent: hereda isLoading, errorMessage,
  // isFieldInvalid(), getFieldError(), setError(), setLoading(), etc.
  // Principio L de SOLID: LoginComponent ES UN BaseFormComponent.

  form!: FormGroup;
  // El ! le dice a TypeScript "confía en mí, este campo se inicializa en ngOnInit"
  // (non-null assertion operator)

  hidePassword = true;  // Para el ojo de mostrar/ocultar contraseña

  constructor(
    private fb: FormBuilder,   // FormBuilder: helper de Angular para crear formularios
    private authService: AuthService,
    private router: Router
  ) {
    super();
    // super() llama al constructor de BaseFormComponent.
    // Obligatorio cuando se hereda de una clase con constructor.
  }

  ngOnInit(): void {
    // ngOnInit: ciclo de vida de Angular. Se ejecuta cuando el componente
    // termina de inicializarse. Aquí inicializas datos, formularios, etc.
    this.initForm();
  }

  private initForm(): void {
    this.form = this.fb.group({
      // fb.group() crea el FormGroup con sus controles.
      // Formato: nombreCampo: [valorInicial, [validadores]]
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    // Primero verificamos que el formulario sea válido
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // markAllAsTouched(): marca todos los campos como "tocados"
      // para que se muestren los mensajes de error
      return;
    }

    this.setLoading(true);   // Del BaseFormComponent
    this.clearMessages();    // Del BaseFormComponent

    this.authService.login(this.form.value).pipe(
      takeUntil(this.destroy$)
      // takeUntil: cancela la suscripción cuando destroy$ emita
      // (cuando el componente se destruya). Previene memory leaks.
    ).subscribe({
      next: () => {
        // next: se ejecuta cuando la petición es exitosa
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // error: se ejecuta cuando hay un error HTTP
        const msg = err.error?.detail || 'Usuario o contraseña incorrectos.';
        this.setError(msg);   // Del BaseFormComponent
      }
    });
  }
}