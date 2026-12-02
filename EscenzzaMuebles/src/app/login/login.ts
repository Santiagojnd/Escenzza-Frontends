
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, UsuarioAutenticado } from '../auth/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private router = inject(Router);
  private authService = inject(AuthService);

  // DATOS DEL FORMULARIO
  correo: string = '';
  contrasena: string = '';

  // ESTADO DEL FORMULARIO
  mostrarContrasena: boolean = false;
  formularioEnviado: boolean = false;
  enviando: boolean = false;

  // MENSAJES
  mensajeError: string = '';

  // MOSTRAR U OCULTAR CONTRASEÑA
  cambiarVisibilidad(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  // INICIAR SESIÓN
  async iniciarSesion(formulario: NgForm): Promise<void> {

    this.formularioEnviado = true;
    this.mensajeError = '';

    // VALIDAR CAMPOS
    if (formulario.invalid || this.enviando) {
      return;
    }

    this.enviando = true;

    try {

      // CONEXIÓN CON EL BACKEND EXPRESS
      const respuesta = await fetch(
        'https://muebleria-9blk.onrender.com/auth/login-cliente',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            correo: this.correo.trim(),
            password: this.contrasena
          })
        }
      );

      const resultado = await respuesta.json();

      // VALIDAR RESPUESTA
      if (!respuesta.ok || !resultado.success) {

        if (respuesta.status === 401) {
          this.mensajeError =
            'El correo o la contraseña son incorrectos.';
        } else {
          this.mensajeError =
            resultado.message ||
            'No fue posible iniciar sesión. Inténtalo nuevamente.';
        }

        return;
      }

      // GUARDAR TOKEN Y DATOS DEL CLIENTE
      const token: string = resultado.data.token;
      const usuario: UsuarioAutenticado = resultado.data.usuario;

      this.authService.iniciarSesion(token, usuario);

      // REDIRIGIR AL CATÁLOGO
      await this.router.navigate(['/catalogo']);

    } catch (error) {

      this.mensajeError =
        'No se pudo conectar con el servidor. ' +
        'Verifica que la API esté funcionando.';

    } finally {

      this.enviando = false;

    }
  }
}
