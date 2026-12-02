import { Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../carrito/carrito.service';

// PRODUCTO QUE UTILIZA EL FRONTEND
interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  imagen: string;
  precioEstimado: number | null;
}

// ESTRUCTURA DE LOS PRODUCTOS QUE ENVÍA EL BACKEND
interface ProductoApi {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio?: number | string | null;
  precio_estimado?: number | string | null;
  precio_base?: number | string | null;
  activo: boolean;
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

// RESPUESTA DE LA API
interface RespuestaProductos {
  success: boolean;
  message: string;
  data: ProductoApi[];
}

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {

  // SERVICIO DEL CARRITO
  carrito = inject(CarritoService);

  // ESTADOS DEL CATÁLOGO
  productoAgregadoId: number | null = null;
  cargando = true;
  errorCarga = '';
  mostrarCarritoFlotante = false;

  // BUSCADOR Y FILTROS
  busqueda = '';
  categoriaSeleccionada = 'Todos';

  categorias: string[] = ['Todos'];

  // PRODUCTOS OBTENIDOS DE MYSQL
  productos: Producto[] = [];

  // DIRECCIÓN DEL BACKEND
  private readonly API_URL = 'https://muebleria-9blk.onrender.com';

  // DETECTAR SCROLL PARA MOSTRAR U OCULTAR LA BOLITA DEL CARRITO
  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.mostrarCarritoFlotante = window.scrollY > 180;
  }

  // CARGAR PRODUCTOS AL INICIAR EL COMPONENTE
  ngOnInit(): void {
    this.cargarProductos();
    this.onWindowScroll();
  }

  // CONSULTAR PRODUCTOS DEL BACKEND
  async cargarProductos(): Promise<void> {

    this.cargando = true;
    this.errorCarga = '';

    try {

      const respuesta = await fetch(`${this.API_URL}/producto`);

      if (!respuesta.ok) {
        throw new Error(`Error del servidor: ${respuesta.status}`);
      }

      const resultado: RespuestaProductos = await respuesta.json();

      if (!resultado.success || !Array.isArray(resultado.data)) {
        throw new Error('La respuesta del servidor no tiene el formato esperado');
      }

      // CONVERTIR LOS PRODUCTOS DEL BACKEND AL FORMATO DEL FRONTEND
      this.productos = resultado.data.map((producto) => {

        // BUSCAR LA IMAGEN PRINCIPAL
        const imagenPrincipal =
          producto.imagenes?.find(imagen => imagen.es_principal) ??
          producto.imagenes?.slice().sort((a, b) => a.orden - b.orden)[0];

        // CONSTRUIR LA URL DE LA IMAGEN
        let imagen = '';

        if (imagenPrincipal?.url) {
          imagen = imagenPrincipal.url.startsWith('http')
            ? imagenPrincipal.url
            : `${this.API_URL}${imagenPrincipal.url.startsWith('/')
                ? ''
                : '/'}${imagenPrincipal.url}`;
        }

        // OBTENER PRECIO ESTIMADO SI VIENE DEL BACKEND
        const valorPrecio =
          producto.precio ??
          producto.precio_estimado ??
          producto.precio_base ??
          null;

        const precioNumerico =
          valorPrecio !== null && valorPrecio !== '' && !isNaN(Number(valorPrecio))
            ? Number(valorPrecio)
            : null;

        return {
          id: producto.id,
          nombre: producto.nombre,
          categoria: producto.categoria?.nombre ?? 'Sin categoría',
          descripcion: producto.descripcion ?? '',
          imagen,
          precioEstimado: precioNumerico
        };

      });

      // GENERAR CATEGORÍAS AUTOMÁTICAMENTE
      const categoriasUnicas = [
        ...new Set(
          this.productos
            .map(producto => producto.categoria)
            .filter(categoria => categoria !== 'Sin categoría')
        )
      ];

      this.categorias = ['Todos', ...categoriasUnicas];

      // REINICIAR FILTRO SI LA CATEGORÍA YA NO EXISTE
      if (
        this.categoriaSeleccionada !== 'Todos' &&
        !this.categorias.includes(this.categoriaSeleccionada)
      ) {
        this.categoriaSeleccionada = 'Todos';
      }

    } catch (error) {

      console.error('Error al cargar el catálogo:', error);

      this.errorCarga =
        'No fue posible cargar los productos. Verifica que el servidor esté funcionando.';

    } finally {
      this.cargando = false;
    }
  }

  // AGREGAR PRODUCTO AL CARRITO
  agregarAlCarrito(producto: {
    id: number;
    nombre: string;
    imagen: string;
  }): void {

    this.carrito.agregarProducto({
      id: producto.id,
      nombre: producto.nombre,
      imagen: producto.imagen
    });

    this.productoAgregadoId = producto.id;
  }

  // CONSULTAR CANTIDAD DE UN PRODUCTO EN EL CARRITO
  cantidadEnCarrito(id: number): number {

    const producto = this.carrito.productos().find(
      item => item.id === id
    );

    return producto?.cantidad ?? 0;
  }

  // FILTRAR PRODUCTOS
  get productosFiltrados(): Producto[] {

    const texto = this.busqueda.trim().toLowerCase();

    return this.productos.filter(producto => {

      const coincideCategoria =
        this.categoriaSeleccionada === 'Todos' ||
        producto.categoria === this.categoriaSeleccionada;

      const coincideBusqueda =
        producto.nombre.toLowerCase().includes(texto) ||
        producto.descripcion.toLowerCase().includes(texto) ||
        producto.categoria.toLowerCase().includes(texto);

      return coincideCategoria && coincideBusqueda;

    });
  }

  // SELECCIONAR CATEGORÍA
  seleccionarCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria;
  }

  // LIMPIAR FILTROS
  limpiarFiltros(): void {
    this.busqueda = '';
    this.categoriaSeleccionada = 'Todos';
  }

  // COTIZACIÓN DIRECTA POR WHATSAPP
  cotizarProducto(nombre: string): string {

    const telefono = '523316229602';

    const mensaje =
      `Hola, buen día. Estoy viendo el catálogo de ` +
      `Escenzza Muebles y me interesa el producto: ` +
      `${nombre}. ¿Podría proporcionarme información ` +
      `sobre el precio, materiales y medidas?`;

    return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
  }

}