
import { Injectable, signal } from '@angular/core';

export interface UsuarioAutenticado {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly TOKEN_KEY = 'escenzza-token';
  private readonly USUARIO_KEY = 'escenzza-usuario';

  // ESTADO DE LA SESIÓN
  private sesionActiva = signal(
    typeof localStorage !== 'undefined' &&
    !!localStorage.getItem(this.TOKEN_KEY)
  );

  // CONSULTAR SI EL CLIENTE INICIÓ SESIÓN
  autenticado = this.sesionActiva.asReadonly();

  // GUARDAR LA SESIÓN CONFIRMADA POR EL SERVIDOR
  iniciarSesion(token: string, usuario: UsuarioAutenticado): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USUARIO_KEY, JSON.stringify(usuario));

    this.sesionActiva.set(true);
  }

  // OBTENER EL TOKEN PARA PETICIONES PROTEGIDAS
  obtenerToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // OBTENER LOS DATOS DEL CLIENTE
  obtenerUsuario(): UsuarioAutenticado | null {
    const usuarioGuardado = localStorage.getItem(this.USUARIO_KEY);

    if (!usuarioGuardado) {
      return null;
    }

    try {
      return JSON.parse(usuarioGuardado) as UsuarioAutenticado;
    } catch {
      return null;
    }
  }

  // CERRAR SESIÓN
  cerrarSesion(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USUARIO_KEY);

    this.sesionActiva.set(false);
  }

}
