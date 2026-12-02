import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from './categoria';

export interface CotizacionDetalleBackend {
  id?: number;
  cotizacion_id?: number;
  producto_id?: number | null;
  nombre_mueble: string;
  cantidad: number;
  medidas: string;
}

export interface CotizacionBackend {
  id?: number;
  codigo: string;
  cliente_id: number | null;
  nombre_contacto: string | null;
  telefono_contacto: string | null;
  correo_contacto: string | null;
  observaciones: string | null;
  estado: 'pendiente' | 'enviada' | 'aprobada' | 'en_fabricacion' | 'entregada' | 'rechazada' | 'cancelada';
  total_estimado: number | null;
  canal: 'web' | 'whatsapp' | 'telefono' | 'correo' | 'presencial';
  fecha_entrega: string | null;
  cliente?: {
    id: number;
    nombre: string;
    telefono: string | null;
    correo: string | null;
  } | null;
  detalles?: CotizacionDetalleBackend[];
}

@Injectable({
  providedIn: 'root',
})
export class Cotizacion {
  private readonly apiUrl = 'https://muebleria-9blk.onrender.com/cotizacion';

  constructor(private http: HttpClient) {}

  obtenerTodas(): Observable<ApiResponse<CotizacionBackend[]>> {
    return this.http.get<ApiResponse<CotizacionBackend[]>>(this.apiUrl);
  }

  crear(datos: Partial<CotizacionBackend>): Observable<ApiResponse<CotizacionBackend>> {
    return this.http.post<ApiResponse<CotizacionBackend>>(this.apiUrl, datos);
  }

  actualizar(id: number, datos: Partial<CotizacionBackend>): Observable<ApiResponse<CotizacionBackend>> {
    return this.http.put<ApiResponse<CotizacionBackend>>(`${this.apiUrl}/${id}`, datos);
  }

  eliminar(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}