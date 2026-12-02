import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from './categoria';

export interface ProductoImagenBackend {
  id: number;
  producto_id: number;
  url: string;
  texto_alternativo: string | null;
  orden: number;
  es_principal: boolean;
}

export interface ProductoBackend {
  id: number;
  categoria_id: number;
  nombre: string;
  descripcion: string | null;
  sku: string | null;
  precio_estimado: number | null;
  existencias: number;
  medidas: string | null;
  materiales: string | null;
  acabados: string | null;
  herrajes: string | null;
  plano_url: string | null;
  activo: boolean;
  categoria?: {
    id: number;
    nombre: string;
  };
  imagenes?: ProductoImagenBackend[];
}

@Injectable({
  providedIn: 'root',
})
export class Producto {
  private readonly apiUrl = 'https://muebleria-9blk.onrender.com/producto';
  private readonly imagenUrl = 'https://muebleria-9blk.onrender.com/producto-imagen';
  readonly baseUploadsUrl = 'https://muebleria-9blk.onrender.com';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<ApiResponse<ProductoBackend[]>> {
    return this.http.get<ApiResponse<ProductoBackend[]>>(this.apiUrl);
  }

  crear(formData: FormData): Observable<ApiResponse<ProductoBackend>> {
    return this.http.post<ApiResponse<ProductoBackend>>(this.apiUrl, formData);
  }

  actualizar(id: number, formData: FormData): Observable<ApiResponse<ProductoBackend>> {
    return this.http.put<ApiResponse<ProductoBackend>>(`${this.apiUrl}/${id}`, formData);
  }

  eliminar(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  eliminarImagen(imagenId: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.imagenUrl}/${imagenId}`);
  }
}