
import { Injectable, signal, computed } from '@angular/core';

export interface ProductoCarrito {
  id: number;
  nombre: string;
  imagen: string;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {

  private clave = 'escenzza-carrito';

  private productosSignal = signal<ProductoCarrito[]>([]);

  productos = this.productosSignal.asReadonly();

  totalProductos = computed(() =>
    this.productosSignal().reduce(
      (total, producto) => total + producto.cantidad,
      0
    )
  );

  constructor() {
    this.cargarCarrito();
  }

  agregarProducto(producto: {
    id: number;
    nombre: string;
    imagen: string;
  }): void {

    const lista = [...this.productosSignal()];

    const existente = lista.find(
      item => item.id === producto.id
    );

    if (existente) {
      existente.cantidad += 1;
    } else {
      lista.push({
        id: producto.id,
        nombre: producto.nombre,
        imagen: producto.imagen,
        cantidad: 1
      });
    }

    this.actualizar(lista);
  }

  aumentarCantidad(id: number): void {
    this.actualizar(
      this.productosSignal().map(producto =>
        producto.id === id
          ? { ...producto, cantidad: producto.cantidad + 1 }
          : producto
      )
    );
  }

  disminuirCantidad(id: number): void {
    this.actualizar(
      this.productosSignal().map(producto =>
        producto.id === id
          ? {
              ...producto,
              cantidad: Math.max(1, producto.cantidad - 1)
            }
          : producto
      )
    );
  }

  eliminarProducto(id: number): void {
    this.actualizar(
      this.productosSignal().filter(
        producto => producto.id !== id
      )
    );
  }

  vaciarCarrito(): void {
    this.actualizar([]);
  }

  private actualizar(lista: ProductoCarrito[]): void {
    this.productosSignal.set(lista);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        this.clave,
        JSON.stringify(lista)
      );
    }
  }

  private cargarCarrito(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      const guardado = localStorage.getItem(this.clave);

      if (guardado) {
        const datos = JSON.parse(guardado);

        if (Array.isArray(datos)) {
          this.productosSignal.set(datos);
        }
      }
    } catch {
      this.productosSignal.set([]);
    }
  }
}
