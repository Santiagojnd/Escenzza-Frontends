import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Auth, AdminUsuario } from '../../services/auth';

@Component({
  selector: 'app-encabezado',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './encabezado.html'
})
export class EncabezadoComponent implements OnInit {
  usuarioActual: AdminUsuario | null = null;

  mostrarModalPerfil: boolean = false;
  guardandoPerfil: boolean = false;
  errorPerfil: string = '';

  perfilForm = {
    nombre: '',
    correo: '',
    password: '',
    confirmarPassword: ''
  };

  constructor(
    private router: Router,
    private authService: Auth
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.obtenerUsuarioActual();
  }

  obtenerIniciales(nombre?: string): string {
    if (!nombre) return 'AD';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }

  abrirModalPerfil(): void {
    this.usuarioActual = this.authService.obtenerUsuarioActual();
    this.errorPerfil = '';
    this.perfilForm = {
      nombre: this.usuarioActual?.nombre || '',
      correo: this.usuarioActual?.correo || '',
      password: '',
      confirmarPassword: ''
    };
    this.mostrarModalPerfil = true;
  }

  cerrarModalPerfil(): void {
    this.mostrarModalPerfil = false;
    this.errorPerfil = '';
    this.perfilForm.password = '';
    this.perfilForm.confirmarPassword = '';
  }

  guardarPerfil(): void {
    if (!this.usuarioActual?.id) {
      this.errorPerfil = 'No se pudo identificar la sesión actual. Vuelve a iniciar sesión.';
      return;
    }

    const nombre = this.perfilForm.nombre.trim();
    const correo = this.perfilForm.correo.trim();
    const password = this.perfilForm.password.trim();
    const confirmar = this.perfilForm.confirmarPassword.trim();

    if (nombre.length < 3) {
      this.errorPerfil = 'El nombre debe tener al menos 3 caracteres.';
      return;
    }

    if (!correo || !correo.includes('@')) {
      this.errorPerfil = 'Ingresa un correo electrónico válido.';
      return;
    }

    if (password && password.length < 6) {
      this.errorPerfil = 'La nueva contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (password !== confirmar) {
      this.errorPerfil = 'Las contraseñas no coinciden.';
      return;
    }

    const payload: { nombre: string; correo: string; password?: string } = {
      nombre,
      correo
    };

    if (password) {
      payload.password = password;
    }

    this.guardandoPerfil = true;
    this.errorPerfil = '';

    this.authService.actualizarPerfil(this.usuarioActual.id, payload).subscribe({
      next: (res) => {
        this.guardandoPerfil = false;
        if (res.success && res.data) {
          this.usuarioActual = {
            id: res.data.id,
            nombre: res.data.nombre,
            correo: res.data.correo,
            rol: 'admin'
          };
          this.cerrarModalPerfil();
        } else {
          this.errorPerfil = res.message || 'No se pudo actualizar el perfil.';
        }
      },
      error: (err) => {
        this.guardandoPerfil = false;
        this.errorPerfil =
          err.error?.data?.[0]?.message ||
          err.error?.message ||
          'Error al actualizar el perfil';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}