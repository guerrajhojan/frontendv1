

// src/app/app.module.ts

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';

@NgModule({
  declarations: [
    AppComponent   // Solo el componente raíz aquí
    // LoginComponent, RegisterComponent, etc. van en sus propios módulos
  ],
  imports: [
    BrowserModule,           // Funcionalidades básicas del navegador (ngIf, ngFor, etc.)
    BrowserAnimationsModule, // Necesario para Angular Material
    HttpClientModule,        // Permite usar HttpClient en toda la app
    AppRoutingModule,        // Las rutas principales
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
      // multi: true porque puede haber varios interceptors.
      // Angular los aplica en cadena, en el orden en que están registrados.
      // Sin multi: true, este interceptor REEMPLAZARÍA cualquier otro.
    }
  ],
  bootstrap: [AppComponent]
  // bootstrap: le dice a Angular qué componente renderizar primero al cargar la app.
})
export class AppModule { }