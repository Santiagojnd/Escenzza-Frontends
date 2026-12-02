import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Categoria as CategoriaService, CategoriaItem } from '../../services/categoria';
import {
  Producto as ProductoService,
  ProductoBackend,
  ProductoImagenBackend
} from '../../services/producto';

export interface Categoria {
  id?: number;
  nombre: string;
  descripcion: string;
  estado: 'activo' | 'inactivo' | 'agotado';
  imagen: string;
}

export interface ProductoForm {
  id?: number;
  categoria_id: number | null;
  nombre: string;
  sku: string;
  precio_estimado: number | null;
  existencias: number;
  largo: string;
  fondo: string;
  alto: string;
  materiales: string;
  acabados: string;
  herrajes: string;
  descripcion: string;
  activo: boolean;
}

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class CatalogoComponent implements OnInit {
  // --- CATÁLOGO ABIERTO (VISTA CATÁLOGO COMPLETO) ---
  catalogoAbierto: Categoria | null = null;

  // --- BUSCADORES ---
  terminoBusquedaCatalogo: string = '';
  terminoBusquedaProducto: string = '';

  // --- ESTADO CATÁLOGOS (CATEGORÍAS) ---
  mostrarModal: boolean = false;
  modoEdicion: boolean = false;
  archivoSeleccionado: File | null = null;
  listaCategorias: Categoria[] = [];

  nuevaCategoria: Categoria = {
    nombre: '',
    descripcion: '',
    estado: 'activo',
    imagen: ''
  };

  // --- ESTADO PRODUCTOS DENTRO DE CADA CATÁLOGO ---
  mostrarModalProducto: boolean = false;
  modoEdicionProducto: boolean = false;
  catalogoSeleccionadoNombre: string = '';
  listaProductos: ProductoBackend[] = [];

  // Controla qué imagen (foto del mueble o plano) se está viendo en cada tarjeta
  indiceMediaPorProducto: Record<number, number> = {};

  imagenesSeleccionadas: File[] = [];
  vistasPreviasProducto: string[] = [];
  imagenesExistentes: ProductoImagenBackend[] = [];

  planoSeleccionado: File | null = null;
  planoActualUrl: string | null = null;
  vistaPreviaPlano: string | null = null;
  planoEsPdf: boolean = false;

  nuevoProducto: ProductoForm = this.crearModeloProductoVacio();

  readonly materialesSugeridos: string[] = [
    'Madera de Parota sólida y herrería',
    'Madera de Nogal americano',
    'Madera de Pino estufado y tapiz lino',
    'MDF enchapado en Nogal natural',
    'MDF enchapado en Roble claro',
    'Melamina texturizada de alta resistencia',
    'Estructura de pino y terciopelo'
  ];

  readonly acabadosSugeridos: string[] = [
    'Poliuretano mate',
    'Poliuretano semimate',
    'Poliuretano alto brillo',
    'Aceite natural y cera de abeja',
    'Tinta nogal clásico + barniz mate',
    'Pintura electrostática negro mate'
  ];

  readonly herrajesSugeridos: string[] = [
    'Correderas ocultas cierre lento',
    'Bisagras bidimensionales cierre suave',
    'Jaladeras ocultas tipo gola',
    'Jaladeras de acero negro mate',
    'Sin herrajes (pieza fija)'
  ];

  constructor(
    private categoriaService: CategoriaService,
    private productoService: ProductoService
  ) {}

  ngOnInit(): void {
    this.cargarCategorias();
    this.cargarProductos();
  }

  get categoriasFiltradas(): Categoria[] {
    const q = this.terminoBusquedaCatalogo.toLowerCase().trim();
    if (!q) return this.listaCategorias;

    return this.listaCategorias.filter(
      (cat) =>
        cat.nombre.toLowerCase().includes(q) ||
        cat.descripcion.toLowerCase().includes(q) ||
        cat.estado.toLowerCase().includes(q)
    );
  }

  obtenerProductosFiltrados(categoriaId?: number): ProductoBackend[] {
    const productos = this.obtenerProductosDeCatalogo(categoriaId);
    const q = this.terminoBusquedaProducto.toLowerCase().trim();
    if (!q) return productos;

    return productos.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.descripcion || '').toLowerCase().includes(q) ||
        (p.medidas || '').toLowerCase().includes(q) ||
        (p.materiales || '').toLowerCase().includes(q) ||
        (p.acabados || '').toLowerCase().includes(q) ||
        (p.herrajes || '').toLowerCase().includes(q)
    );
  }

  // ==========================================
  // GALERÍA INTERACTIVA EN TARJETA (FOTOS + PLANO)
  // ==========================================

  esArchivoImagen(url: string | null | undefined): boolean {
    if (!url) return false;
    return /\.(jpg|jpeg|png|webp|gif|bmp|svg)(\?.*)?$/i.test(url) || url.startsWith('data:image/');
  }

  obtenerGaleriaTarjeta(producto: ProductoBackend): { url: string; etiqueta: string }[] {
    const items: { url: string; etiqueta: string }[] = [];

    if (producto.imagenes && producto.imagenes.length > 0) {
      const ordenadas = [...producto.imagenes].sort(
        (a, b) => Number(b.es_principal) - Number(a.es_principal)
      );
      ordenadas.forEach((img, idx) => {
        items.push({
          url: this.resolverUrlProducto(img.url),
          etiqueta: ordenadas.length > 1 ? `Foto ${idx + 1}` : 'Foto del mueble'
        });
      });
    }

    if (producto.plano_url && this.esArchivoImagen(producto.plano_url)) {
      items.push({
        url: this.resolverUrlProducto(producto.plano_url),
        etiqueta: 'Plano técnico'
      });
    }

    return items;
  }

  obtenerIndiceActivo(producto: ProductoBackend): number {
    const galeria = this.obtenerGaleriaTarjeta(producto);
    if (galeria.length === 0) return 0;
    const idx = this.indiceMediaPorProducto[producto.id] ?? 0;
    return idx >= galeria.length ? 0 : idx;
  }

  cambiarMediaProducto(producto: ProductoBackend, direccion: number, event: Event): void {
    event.stopPropagation();
    const galeria = this.obtenerGaleriaTarjeta(producto);
    if (galeria.length <= 1) return;
    const actual = this.obtenerIndiceActivo(producto);
    const siguiente = (actual + direccion + galeria.length) % galeria.length;
    this.indiceMediaPorProducto[producto.id] = siguiente;
  }

  seleccionarMediaProducto(producto: ProductoBackend, indice: number, event: Event): void {
    event.stopPropagation();
    this.indiceMediaPorProducto[producto.id] = indice;
  }

  // ==========================================
  // NAVEGACIÓN ENTRE LISTA Y CATÁLOGO COMPLETO
  // ==========================================

  abrirCatalogoCompleto(categoria: Categoria): void {
    this.terminoBusquedaProducto = '';
    this.catalogoAbierto = categoria;
  }

  cerrarCatalogoCompleto(): void {
    this.terminoBusquedaProducto = '';
    this.catalogoAbierto = null;
  }

  // ==========================================
  // MÉTODOS DE CATÁLOGO (CATEGORÍAS)
  // ==========================================

  cargarCategorias(): void {
    this.categoriaService.obtenerTodas().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaCategorias = res.data.map((cat: CategoriaItem) => ({
            id: cat.id,
            nombre: cat.nombre,
            descripcion: cat.descripcion || '',
            estado: cat.estado || 'activo',
            imagen: cat.imagen
              ? (cat.imagen.startsWith('http') ? cat.imagen : `${this.categoriaService.baseUploadsUrl}${cat.imagen}`)
              : ''
          }));

          if (this.catalogoAbierto?.id) {
            const actualizado = this.listaCategorias.find((c) => c.id === this.catalogoAbierto?.id);
            this.catalogoAbierto = actualizado || null;
          }
        }
      },
      error: (err) => console.error('Error al cargar catálogos:', err)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.archivoSeleccionado = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.nuevaCategoria.imagen = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  abrirModalNuevo(): void {
    this.modoEdicion = false;
    this.limpiarFormulario();
    this.mostrarModal = true;
  }

  abrirModalEditar(categoria: Categoria, event?: Event): void {
    event?.stopPropagation();
    this.modoEdicion = true;
    this.archivoSeleccionado = null;
    this.nuevaCategoria = { ...categoria };
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.limpiarFormulario();
  }

  guardarCategoria(): void {
    if (!this.nuevaCategoria.nombre.trim()) {
      alert('Por favor ingresa el nombre del catálogo.');
      return;
    }

    const formData = new FormData();
    formData.append('nombre', this.nuevaCategoria.nombre.trim());
    formData.append('descripcion', this.nuevaCategoria.descripcion || '');
    formData.append('estado', this.nuevaCategoria.estado);

    if (this.archivoSeleccionado) {
      formData.append('imagen', this.archivoSeleccionado);
    }

    if (this.modoEdicion && this.nuevaCategoria.id) {
      this.categoriaService.actualizar(this.nuevaCategoria.id, formData).subscribe({
        next: () => {
          this.cargarCategorias();
          this.cerrarModal();
        },
        error: (err) => alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al actualizar catálogo')
      });
    } else {
      this.categoriaService.crear(formData).subscribe({
        next: () => {
          this.cargarCategorias();
          this.cerrarModal();
        },
        error: (err) => alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al crear catálogo')
      });
    }
  }

  eliminarCategoria(categoria: Categoria, event?: Event): void {
    event?.stopPropagation();
    if (!categoria.id) return;

    const confirmacion = confirm(`¿Estás seguro de eliminar el catálogo "${categoria.nombre}"?`);
    if (confirmacion) {
      this.categoriaService.eliminar(categoria.id).subscribe({
        next: () => {
          if (this.catalogoAbierto?.id === categoria.id) {
            this.catalogoAbierto = null;
          }
          this.cargarCategorias();
          this.cargarProductos();
        },
        error: (err) => alert(err.error?.message || 'Error al eliminar catálogo')
      });
    }
  }

  limpiarFormulario(): void {
    this.archivoSeleccionado = null;
    this.nuevaCategoria = {
      nombre: '',
      descripcion: '',
      estado: 'activo',
      imagen: ''
    };
  }

  // ==========================================
  // MÉTODOS DE PRODUCTOS DENTRO DEL CATÁLOGO
  // ==========================================

  crearModeloProductoVacio(): ProductoForm {
    return {
      categoria_id: null,
      nombre: '',
      sku: '',
      precio_estimado: null,
      existencias: 0,
      largo: '',
      fondo: '',
      alto: '',
      materiales: '',
      acabados: '',
      herrajes: '',
      descripcion: '',
      activo: true
    };
  }

  private formatearMedidas(prod: ProductoForm): string {
    const dims = [prod.largo.trim(), prod.fondo.trim(), prod.alto.trim()].filter(Boolean);
    return dims.length > 0 ? `${dims.join(' x ')} cm` : '';
  }

  private parsearMedidas(medidasRaw: string | null | undefined): { largo: string; fondo: string; alto: string } {
    if (!medidasRaw) return { largo: '', fondo: '', alto: '' };
    const limpio = medidasRaw.replace(/cm$/i, '').replace(/m/gi, '').trim();
    const partes = limpio.split(/x/i).map((p) => p.trim());
    return {
      largo: partes[0] || '',
      fondo: partes[1] || '',
      alto: partes[2] || ''
    };
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaProductos = res.data;
        }
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  obtenerProductosDeCatalogo(categoriaId?: number): ProductoBackend[] {
    if (!categoriaId) return [];
    return this.listaProductos.filter((p) => p.categoria_id === categoriaId);
  }

  resolverUrlProducto(ruta: string | null): string {
    if (!ruta) return '';
    return ruta.startsWith('http') ? ruta : `${this.productoService.baseUploadsUrl}${ruta}`;
  }

  onImagenesProductoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const archivos = Array.from(input.files).slice(0, 6);
    this.imagenesSeleccionadas = archivos;
    this.vistasPreviasProducto = [];

    archivos.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.vistasPreviasProducto.push(reader.result);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  onPlanoProductoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.planoSeleccionado = file;
      this.planoEsPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if (!this.planoEsPdf) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            this.vistaPreviaPlano = reader.result;
          }
        };
        reader.readAsDataURL(file);
      } else {
        this.vistaPreviaPlano = null;
      }
    }
  }

  abrirModalNuevoProducto(categoria: Categoria, event?: Event): void {
    event?.stopPropagation();
    if (!categoria.id) return;
    this.modoEdicionProducto = false;
    this.limpiarFormularioProducto();
    this.catalogoSeleccionadoNombre = categoria.nombre;
    this.nuevoProducto.categoria_id = categoria.id;
    this.mostrarModalProducto = true;
  }

  abrirModalEditarProducto(producto: ProductoBackend, nombreCatalogo: string, event?: Event): void {
    event?.stopPropagation();
    this.modoEdicionProducto = true;
    this.catalogoSeleccionadoNombre = nombreCatalogo;
    this.imagenesSeleccionadas = [];
    this.vistasPreviasProducto = [];
    this.planoSeleccionado = null;
    this.vistaPreviaPlano = null;
    this.imagenesExistentes = producto.imagenes ? [...producto.imagenes] : [];
    this.planoActualUrl = producto.plano_url ? this.resolverUrlProducto(producto.plano_url) : null;
    this.planoEsPdf = Boolean(producto.plano_url && producto.plano_url.toLowerCase().endsWith('.pdf'));

    const dims = this.parsearMedidas(producto.medidas);

    this.nuevoProducto = {
      id: producto.id,
      categoria_id: producto.categoria_id,
      nombre: producto.nombre,
      sku: producto.sku || '',
      precio_estimado: producto.precio_estimado ?? null,
      existencias: producto.existencias ?? 0,
      largo: dims.largo,
      fondo: dims.fondo,
      alto: dims.alto,
      materiales: producto.materiales || '',
      acabados: producto.acabados || '',
      herrajes: producto.herrajes || '',
      descripcion: producto.descripcion || '',
      activo: producto.activo
    };

    this.mostrarModalProducto = true;
  }

  cerrarModalProducto(): void {
    this.mostrarModalProducto = false;
    this.limpiarFormularioProducto();
  }

  eliminarImagenGuardada(imagen: ProductoImagenBackend): void {
    const confirmar = confirm('¿Eliminar esta fotografía del producto?');
    if (!confirmar) return;

    this.productoService.eliminarImagen(imagen.id).subscribe({
      next: () => {
        this.imagenesExistentes = this.imagenesExistentes.filter((i) => i.id !== imagen.id);
        this.cargarProductos();
      },
      error: (err) => alert(err.error?.message || 'Error al eliminar la imagen')
    });
  }

  guardarProducto(): void {
    if (!this.nuevoProducto.categoria_id) {
      alert('No se detectó el catálogo destino.');
      return;
    }

    if (!this.nuevoProducto.nombre.trim()) {
      alert('Por favor ingresa el nombre del producto.');
      return;
    }

    const formData = new FormData();
    formData.append('categoria_id', String(this.nuevoProducto.categoria_id));
    formData.append('nombre', this.nuevoProducto.nombre.trim());
    formData.append('descripcion', this.nuevoProducto.descripcion.trim());
    if (this.modoEdicionProducto && this.nuevoProducto.sku.trim()) {
      formData.append('sku', this.nuevoProducto.sku.trim());
    }
    formData.append('existencias', String(Number(this.nuevoProducto.existencias) || 0));
    formData.append('medidas', this.formatearMedidas(this.nuevoProducto));
    formData.append('materiales', this.nuevoProducto.materiales.trim());
    formData.append('acabados', this.nuevoProducto.acabados.trim());
    formData.append('herrajes', this.nuevoProducto.herrajes.trim());
    formData.append('activo', String(this.nuevoProducto.activo));

    if (
      this.nuevoProducto.precio_estimado !== null &&
      this.nuevoProducto.precio_estimado !== undefined &&
      String(this.nuevoProducto.precio_estimado) !== ''
    ) {
      formData.append('precio_estimado', String(Number(this.nuevoProducto.precio_estimado)));
    }

    this.imagenesSeleccionadas.forEach((file) => {
      formData.append('imagenes', file);
    });

    if (this.planoSeleccionado) {
      formData.append('plano', this.planoSeleccionado);
    }

    if (this.modoEdicionProducto && this.nuevoProducto.id) {
      this.productoService.actualizar(this.nuevoProducto.id, formData).subscribe({
        next: () => {
          this.cargarProductos();
          this.cerrarModalProducto();
        },
        error: (err) =>
          alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al actualizar producto')
      });
    } else {
      this.productoService.crear(formData).subscribe({
        next: () => {
          this.cargarProductos();
          this.cerrarModalProducto();
        },
        error: (err) =>
          alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al registrar producto')
      });
    }
  }

  eliminarProducto(producto: ProductoBackend, event?: Event): void {
    event?.stopPropagation();
    const confirmacion = confirm(`¿Estás seguro de eliminar el producto "${producto.nombre}"?`);
    if (confirmacion) {
      this.productoService.eliminar(producto.id).subscribe({
        next: () => this.cargarProductos(),
        error: (err) => alert(err.error?.message || 'Error al eliminar producto')
      });
    }
  }

  limpiarFormularioProducto(): void {
    this.catalogoSeleccionadoNombre = '';
    this.imagenesSeleccionadas = [];
    this.vistasPreviasProducto = [];
    this.imagenesExistentes = [];
    this.planoSeleccionado = null;
    this.planoActualUrl = null;
    this.vistaPreviaPlano = null;
    this.planoEsPdf = false;
    this.nuevoProducto = this.crearModeloProductoVacio();
  }
}