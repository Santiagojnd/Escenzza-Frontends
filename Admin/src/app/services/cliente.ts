import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from './categoria';

export interface DireccionBackend {
  id?: number;
  cliente_id?: number;
  destinatario: string | null;
  calle_numero: string | null;
  colonia: string | null;
  ciudad: string | null;
  estado: string | null;
  codigo_postal: string | null;
  referencias: string | null;
  principal: boolean;
}

export interface ClienteBackend {
  id?: number;
  nombre: string;
  telefono: string | null;
  correo: string | null;
  activo?: boolean;
  direcciones?: DireccionBackend[];
}

@Injectable({
  providedIn: 'root',
})
export class Cliente {
  private readonly apiUrl = 'https://muebleria-9blk.onrender.com/cliente';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<ApiResponse<ClienteBackend[]>> {
    return this.http.get<ApiResponse<ClienteBackend[]>>(this.apiUrl);
  }

  crear(datos: Record<string, unknown>): Observable<ApiResponse<ClienteBackend>> {
    return this.http.post<ApiResponse<ClienteBackend>>(this.apiUrl, datos);
  }

  actualizar(id: number, datos: Record<string, unknown>): Observable<ApiResponse<ClienteBackend>> {
    return this.http.put<ApiResponse<ClienteBackend>>(`${this.apiUrl}/${id}`, datos);
  }

  eliminar(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}