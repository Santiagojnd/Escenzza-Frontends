import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiResponse } from './categoria';

export interface AdminUsuario {
  id: number;
  nombre: string;
  correo: string;
  rol?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  rol?: string;
  data?: {
    id?: number;
    nombre?: string;
    correo?: string;
    token?: string;
    usuario?: AdminUsuario;
  };
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly authUrl = 'https://muebleria-9blk.onrender.com/auth';
  private readonly adminUrl = 'https://muebleria-9blk.onrender.com/administrador';
  private readonly tokenKey = 'escenzza_token';
  private readonly userKey = 'escenzza_admin';

  constructor(private http: HttpClient) {}

  login(correo: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.authUrl}/login-admin`, { correo, password }).pipe(
      tap((res) => {
        const token = res.token || res.data?.token;
        const usuario = res.data?.usuario || res.data;
        if (res.success && token) {
          localStorage.setItem(this.tokenKey, token);
          if (usuario && usuario.id) {
            localStorage.setItem(
              this.userKey,
              JSON.stringify({
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: 'admin',
              })
            );
          }
        }
      })
    );
  }

  obtenerUsuarioActual(): AdminUsuario | null {
    const raw = localStorage.getItem(this.userKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) {
          return parsed;
        }
      } catch {
        // Si falló el parseo, intentamos extraerlo del token
      }
    }

    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      if (payload?.id) {
        const usuario: AdminUsuario = {
          id: payload.id,
          nombre: payload.nombre || 'Administrador',
          correo: payload.correo || '',
          rol: payload.rol || 'admin',
        };
        localStorage.setItem(this.userKey, JSON.stringify(usuario));
        return usuario;
      }
    } catch {
      return null;
    }

    return null;
  }

  actualizarPerfil(
    id: number,
    datos: { nombre: string; correo: string; password?: string }
  ): Observable<ApiResponse<{ id: number; nombre: string; correo: string; activo: boolean }>> {
    return this.http
      .put<ApiResponse<{ id: number; nombre: string; correo: string; activo: boolean }>>(
        `${this.adminUrl}/${id}`,
        datos
      )
      .pipe(
        tap((res) => {
          if (res.success && res.data) {
            localStorage.setItem(
              this.userKey,
              JSON.stringify({
                id: res.data.id,
                nombre: res.data.nombre,
                correo: res.data.correo,
                rol: 'admin',
              })
            );
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  estaAutenticado(): boolean {
    return Boolean(this.getToken());
  }
}