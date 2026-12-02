import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {
  correo: string = '';
  password: string = '';
  cargando: boolean = false;
  mensajeError: string = '';

  constructor(private router: Router, private authService: Auth) {}

  iniciarSesion(event: Event) {
    event.preventDefault();
    this.mensajeError = '';

    const correoLimpio = this.correo.trim();
    if (!correoLimpio || !this.password) {
      this.mensajeError = 'Ingresa tu correo y contraseña.';
      return;
    }

    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexCorreo.test(correoLimpio)) {
      this.mensajeError = 'Ingresa un correo electrónico válido.';
      return;
    }

    this.cargando = true;
    this.authService.login(correoLimpio, this.password).subscribe({
      next: (res) => {
        this.cargando = false;
        if (res.success) {
          this.router.navigate(['/inicio']);
        } else {
          this.mensajeError = res.message || 'No se pudo iniciar sesión.';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'Correo o contraseña incorrectos.';
      }
    });
  }
}