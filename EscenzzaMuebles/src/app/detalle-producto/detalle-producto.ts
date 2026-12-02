import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CarritoService } from '../carrito/carrito.service';

// ==========================================
// INTERFAZ DEL PRODUCTO EN FRONTEND
// ==========================================
interface ProductoDetalle {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  imagenes: string[];
  precioEstimado: number | null;
  medidas?: string;
  materiales?: string[];
  acabados?: string[];
  herrajes?: string[];
  plano?: string;
}

// ==========================================
// ESTRUCTURA QUE ENVÍA EL BACKEND
// ==========================================
interface ProductoApi {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio?: number | string | null;
  precio_estimado?: number | string | null;
  precio_base?: number | string | null;
  medidas?: string | null;
  materiales?: string[] | string | null;
  acabados?: string[] | string | null;
  herrajes?: string[] | string | null;
  plano?: string | null;
  plano_url?: string | null;
  activo?: boolean;
  categoria?: {
    nombre?: string;
  };
  imagenes?: {
    id: number;
    url: string;
    es_principal: boolean;
    orden: number;
  }[];
}

@Component({
  selector: 'app-detalle-producto',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalle-producto.html',
  styleUrl: './detalle-producto.css'
})
export class DetalleProducto {

  carrito = inject(CarritoService);
  private ruta = inject(ActivatedRoute);

  private readonly API_URL = 'https://muebleria-9blk.onrender.com';
  private readonly telefonoWhatsApp = '523316229602';

  producto?: ProductoDetalle;
  imagenSeleccionada = '';
  productoAgregado = false;
  cargando = true;
  errorCarga = '';

  constructor() {
    this.ruta.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe(parametros => {
        const id = Number(parametros.get('id'));
        this.productoAgregado = false;

        if (!id) {
          this.producto = undefined;
          this.cargando = false;
          return;
        }

        void this.cargarProducto(id);
      });
  }

  // ==========================================
  // CARGAR PRODUCTO DESDE EL BACKEND
  // ==========================================
  async cargarProducto(id: number): Promise<void> {
    this.cargando = true;
    this.errorCarga = '';
    this.producto = undefined;

    try {
      let productoApi: ProductoApi | undefined;

      // 1. Intentar obtener el producto directo por ID
      const respIndividual = await fetch(`${this.API_URL}/producto/${id}`);

      if (respIndividual.ok) {
        const jsonIndividual = await respIndividual.json();
        const dato = jsonIndividual?.data ?? jsonIndividual;

        if (Array.isArray(dato)) {
          productoApi = dato.find((p: ProductoApi) => Number(p.id) === id);
        } else if (dato && typeof dato === 'object' && dato.id) {
          productoApi = dato;
        }
      }

      // 2. Respaldo: si no existe ruta /:id, consultar listado general y filtrar
      if (!productoApi) {
        const respLista = await fetch(`${this.API_URL}/producto`);
        if (respLista.ok) {
          const jsonLista = await respLista.json();
          const lista: ProductoApi[] = Array.isArray(jsonLista?.data)
            ? jsonLista.data
            : Array.isArray(jsonLista)
              ? jsonLista
              : [];

          productoApi = lista.find((p) => Number(p.id) === id);
        }
      }

      if (!productoApi) {
        this.producto = undefined;
        return;
      }

      this.producto = this.mapearProducto(productoApi);
      this.imagenSeleccionada = this.producto.imagenes[0] ?? '';

    } catch (error) {
      console.error('Error al cargar detalle del mueble:', error);
      this.errorCarga = 'No fue posible conectar con el servidor para cargar este mueble.';
    } finally {
      this.cargando = false;
    }
  }

  // ==========================================
  // CONVERTIR DATOS DE API A DETALLE FRONTEND
  // ==========================================
  private mapearProducto(item: ProductoApi): ProductoDetalle {
    // Ordenar imágenes (principal primero, luego por orden)
    const imagenesOrdenadas = (item.imagenes ?? [])
      .slice()
      .sort((a, b) => {
        if (a.es_principal !== b.es_principal) {
          return a.es_principal ? -1 : 1;
        }
        return (a.orden ?? 0) - (b.orden ?? 0);
      })
      .map(img => this.resolverUrlImagen(img.url))
      .filter(Boolean);

    // Precio estimado
    const valorPrecio =
      item.precio ??
      item.precio_estimado ??
      item.precio_base ??
      null;

    const precioEstimado =
      valorPrecio !== null && valorPrecio !== '' && !isNaN(Number(valorPrecio))
        ? Number(valorPrecio)
        : null;

    // Plano técnico (si viene de BD o coincide con los planos técnicos locales)
    const planoRaw = item.plano ?? item.plano_url ?? '';
    const plano = planoRaw ? this.resolverUrlImagen(planoRaw) : undefined;

    return {
      id: item.id,
      nombre: item.nombre,
      categoria: item.categoria?.nombre ?? 'Sin categoría',
      descripcion: item.descripcion ?? '',
      imagenes: imagenesOrdenadas.length > 0 ? imagenesOrdenadas : ['/imagenes/Logo.jpg'],
      precioEstimado,
      medidas: item.medidas || undefined,
      materiales: this.normalizarLista(item.materiales),
      acabados: this.normalizarLista(item.acabados),
      herrajes: this.normalizarLista(item.herrajes),
      plano
    };
  }

  private resolverUrlImagen(url: string): string {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('/imagenes/')) {
      return url;
    }
    return `${this.API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  private normalizarLista(valor?: string[] | string | null): string[] | undefined {
    if (!valor) return undefined;
    if (Array.isArray(valor)) {
      const limpios = valor.map(v => String(v).trim()).filter(Boolean);
      return limpios.length ? limpios : undefined;
    }
    if (typeof valor === 'string') {
      try {
        const parsed = JSON.parse(valor);
        if (Array.isArray(parsed)) {
          const limpios = parsed.map(v => String(v).trim()).filter(Boolean);
          return limpios.length ? limpios : undefined;
        }
      } catch {
        // Si no es JSON, dividir por salto de línea o coma
      }
      const partes = valor
        .split(/\r?\n|,/)
        .map(v => v.trim())
        .filter(Boolean);
      return partes.length ? partes : undefined;
    }
    return undefined;
  }

  // ==========================================
  // CARRITO Y GALERÍA
  // ==========================================
  agregarAlCarrito(): void {
    if (!this.producto) return;

    this.carrito.agregarProducto({
      id: this.producto.id,
      nombre: this.producto.nombre,
      imagen: this.producto.imagenes[0]
    });

    this.productoAgregado = true;
  }

  get cantidadEnCarrito(): number {
    if (!this.producto) return 0;

    const encontrado = this.carrito.productos().find(
      item => item.id === this.producto?.id
    );

    return encontrado?.cantidad ?? 0;
  }

  seleccionarImagen(imagen: string): void {
    this.imagenSeleccionada = imagen;
  }

  // ==========================================
  // COTIZACIÓN POR WHATSAPP
  // ==========================================
  cotizarProducto(nombre: string): string {
    const mensaje =
      `Hola, buen día. Estoy viendo el catálogo de ` +
      `Escenzza Muebles y me interesa el producto: ` +
      `${nombre}. ¿Podría proporcionarme información ` +
      `sobre su precio, medidas, materiales y disponibilidad?`;

    return `https://wa.me/${this.telefonoWhatsApp}?text=${encodeURIComponent(mensaje)}`;
  }

}