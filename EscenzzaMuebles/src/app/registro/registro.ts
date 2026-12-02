
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {

  // DATOS DEL CLIENTE
  nombres = '';
  apellidos = '';
  celular = '';
  correo = '';
  contrasena = '';
  confirmarContrasena = '';

  // ESTADO DEL FORMULARIO
  mostrarContrasena = false;
  mostrarConfirmacion = false;
  formularioEnviado = false;
  enviando = false;
  registroExitoso = false;

  mensajeError = '';

  get contrasenasCoinciden(): boolean {
    return this.contrasena === this.confirmarContrasena;
  }

  cambiarVisibilidad(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  cambiarVisibilidadConfirmacion(): void {
    this.mostrarConfirmacion = !this.mostrarConfirmacion;
  }

  // REGISTRAR CLIENTE
  async registrarCliente(formulario: NgForm): Promise<void> {

    this.formularioEnviado = true;
    this.mensajeError = '';

    if (
      formulario.invalid ||
      !this.contrasenasCoinciden ||
      this.enviando
    ) {
      return;
    }

    this.enviando = true;

    try {

      // CONEXIÓN CON EL BACKEND EXPRESS
      const respuesta = await fetch(
        'https://muebleria-9blk.onrender.com/auth/registro-cliente',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nombre: `${this.nombres.trim()} ${this.apellidos.trim()}`,
            telefono: this.celular.trim(),
            correo: this.correo.trim().toLowerCase(),
            password: this.contrasena
          })
        }
      );

      const resultado = await respuesta.json();

      // VALIDAR RESPUESTA DEL SERVIDOR
      if (!respuesta.ok || !resultado.success) {

        if (respuesta.status === 400 || respuesta.status === 409) {
          this.mensajeError =
            resultado.message || 'Revisa los datos ingresados.';
        } else {
          this.mensajeError =
            resultado.message || 'No fue posible crear la cuenta.';
        }

        return;
      }

      // CONFIRMAR REGISTRO EXITOSO
      this.registroExitoso = true;

      this.contrasena = '';
      this.confirmarContrasena = '';

    } catch (error) {

      this.mensajeError =
        'No se pudo conectar con el servidor. ' +
        'Verifica que la API esté funcionando.';

    } finally {

      this.enviando = false;

    }
  }
}
