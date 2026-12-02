import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategoriaItem {
  id?: number;
  nombre: string;
  descripcion: string;
  estado: 'activo' | 'inactivo' | 'agotado';
  imagen: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class Categoria {
  private readonly apiUrl = 'https://muebleria-9blk.onrender.com/categoria';
  readonly baseUploadsUrl = 'https://muebleria-9blk.onrender.com';

  constructor(private http: HttpClient) {}

  obtenerTodas(): Observable<ApiResponse<CategoriaItem[]>> {
    return this.http.get<ApiResponse<CategoriaItem[]>>(this.apiUrl);
  }

  crear(formData: FormData): Observable<ApiResponse<CategoriaItem>> {
    return this.http.post<ApiResponse<CategoriaItem>>(this.apiUrl, formData);
  }

  actualizar(id: number, formData: FormData): Observable<ApiResponse<CategoriaItem>> {
    return this.http.put<ApiResponse<CategoriaItem>>(`${this.apiUrl}/${id}`, formData);
  }

  eliminar(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}