import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Cotizacion as CotizacionService,
  CotizacionBackend,
  CotizacionDetalleBackend
} from '../../services/cotizacion';
import { Cliente as ClienteService, ClienteBackend } from '../../services/cliente';
import { Producto as ProductoService, ProductoBackend } from '../../services/producto';

interface DetalleCotizacionForm {
  id?: number;
  producto_id: number | null;
  nombre_mueble: string;
  cantidad: number;
  largo: string;
  fondo: string;
  alto: string;
  material_principal: string;
  especificaciones_material: string;
  acabado: string;
  herrajes: string;
  observaciones: string;
  archivo_isometrico: string | null;
  archivo_es_imagen: boolean;
  archivo_nuevo?: File | null;
  vista_previa?: string | null;
}

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css'
})
export class PedidosComponent implements OnInit {
  mostrarModal: boolean = false;
  editandoId: number | null = null;

  terminoBusqueda: string = '';
  filtroEstado: string = '';

  listaCotizaciones: CotizacionBackend[] = [];
  listaClientes: ClienteBackend[] = [];
  listaProductos: ProductoBackend[] = [];

  nuevaCotizacion: CotizacionBackend = this.crearModeloVacio();
  detallesForm: DetalleCotizacionForm[] = [this.crearDetalleVacio()];

  readonly materialesSugeridos: string[] = [
    'Melamina de 16 mm',
    'MDF enchapado en Nogal',
    'MDF enchapado en Roble',
    'Madera de Parota sólida',
    'Madera de Nogal americano',
    'Madera de Pino estufado',
    'Estructura tubular metálica y melamina',
    'Vidrio templado y estructura metálica'
  ];

  readonly acabadosSugeridos: string[] = [
    'Roble natural',
    'Nogal clásico',
    'Poliuretano mate',
    'Poliuretano semimate',
    'Blanco mate',
    'Negro mate',
    'Gris Oxford',
    'Aceite natural y cera'
  ];

  readonly herrajesSugeridos: string[] = [
    'Correderas telescópicas y jaladeras metálicas',
    'Correderas ocultas cierre lento',
    'Bisagras de cierre suave',
    'Jaladeras ocultas tipo gola',
    'Herrajes de fijación metálicos',
    'Sin herrajes (pieza fija)'
  ];

  constructor(
    private cotizacionService: CotizacionService,
    private clienteService: ClienteService,
    private productoService: ProductoService
  ) {}

  ngOnInit(): void {
    this.cargarCotizaciones();
    this.cargarClientes();
    this.cargarProductos();
  }

  get cotizacionesFiltradas(): CotizacionBackend[] {
    const q = this.terminoBusqueda.toLowerCase().trim();

    return this.listaCotizaciones.filter((cot) => {
      if (this.filtroEstado && cot.estado !== this.filtroEstado) {
        return false;
      }

      if (!q) return true;

      const codigo = (cot.codigo || `COT-${cot.id}`).toLowerCase();
      const cliente = (cot.cliente?.nombre || cot.nombre_contacto || '').toLowerCase();
      const telefono = (cot.telefono_contacto || cot.cliente?.telefono || '').toLowerCase();
      const correo = (cot.correo_contacto || cot.cliente?.correo || '').toLowerCase();
      const muebles = (cot.detalles || [])
        .map((d: any) =>
          `${d.nombre_mueble || ''} ${d.medidas || ''} ${d.material_principal || ''} ${d.acabado || ''} ${d.herrajes || ''}`.toLowerCase()
        )
        .join(' ');
      const obs = (cot.observaciones || '').toLowerCase();

      return (
        codigo.includes(q) ||
        cliente.includes(q) ||
        telefono.includes(q) ||
        correo.includes(q) ||
        muebles.includes(q) ||
        obs.includes(q)
      );
    });
  }

  crearModeloVacio(): CotizacionBackend {
    return {
      codigo: '',
      cliente_id: null,
      nombre_contacto: '',
      telefono_contacto: '',
      correo_contacto: '',
      observaciones: '',
      estado: 'pendiente',
      canal: 'whatsapp',
      total_estimado: null,
      fecha_entrega: null,
      detalles: []
    };
  }

  crearDetalleVacio(): DetalleCotizacionForm {
    return {
      producto_id: null,
      nombre_mueble: '',
      cantidad: 1,
      largo: '',
      fondo: '',
      alto: '',
      material_principal: '',
      especificaciones_material: '',
      acabado: '',
      herrajes: '',
      observaciones: '',
      archivo_isometrico: null,
      archivo_es_imagen: false,
      archivo_nuevo: null,
      vista_previa: null
    };
  }

  cargarCotizaciones(): void {
    this.cotizacionService.obtenerTodas().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaCotizaciones = res.data;
        }
      },
      error: (err) => console.error('Error al cargar cotizaciones:', err)
    });
  }

  cargarClientes(): void {
    this.clienteService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaClientes = res.data;
        }
      },
      error: (err) => console.error('Error al cargar clientes:', err)
    });
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaProductos = res.data;
        }
      },
      error: (err) => console.error('Error al cargar catálogo de muebles:', err)
    });
  }

  onClienteSeleccionado(): void {
    const idSeleccionado = Number(this.nuevaCotizacion.cliente_id);
    if (!idSeleccionado) {
      this.nuevaCotizacion.cliente_id = null;
      return;
    }
    const cliente = this.listaClientes.find((c) => c.id === idSeleccionado);
    if (cliente) {
      this.nuevaCotizacion.nombre_contacto = cliente.nombre;
      this.nuevaCotizacion.telefono_contacto = cliente.telefono || '';
      this.nuevaCotizacion.correo_contacto = cliente.correo || '';
    }
  }

  onProductoCatalogoSeleccionado(detalle: DetalleCotizacionForm): void {
    const prodId = Number(detalle.producto_id);
    if (!prodId) {
      detalle.producto_id = null;
      return;
    }
    const prod = this.listaProductos.find((p) => p.id === prodId);
    if (!prod) return;

    detalle.nombre_mueble = prod.nombre;
    const dims = this.parsearMedidas(prod.medidas);
    detalle.largo = dims.largo;
    detalle.fondo = dims.fondo;
    detalle.alto = dims.alto;
    detalle.material_principal = prod.materiales || '';
    detalle.acabado = prod.acabados || '';
    detalle.herrajes = prod.herrajes || '';
    if (prod.descripcion && !detalle.observaciones) {
      detalle.observaciones = prod.descripcion;
    }

    this.recalcularTotalEstimado();
  }

  recalcularTotalEstimado(): void {
    let suma = 0;
    let hayPrecio = false;

    for (const det of this.detallesForm) {
      if (det.producto_id) {
        const prod = this.listaProductos.find((p) => p.id === Number(det.producto_id));
        if (prod && prod.precio_estimado !== null && prod.precio_estimado !== undefined) {
          suma += Number(prod.precio_estimado) * (Number(det.cantidad) || 1);
          hayPrecio = true;
        }
      }
    }

    if (hayPrecio && (!this.nuevaCotizacion.total_estimado || this.editandoId === null)) {
      this.nuevaCotizacion.total_estimado = suma;
    }
  }

  agregarPartida(): void {
    this.detallesForm.push(this.crearDetalleVacio());
  }

  eliminarPartida(index: number): void {
    if (this.detallesForm.length <= 1) return;
    this.detallesForm.splice(index, 1);
    this.recalcularTotalEstimado();
  }

  onIsometricoSelected(event: Event, detalle: DetalleCotizacionForm): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    detalle.archivo_nuevo = file;
    const esImg = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name);
    detalle.archivo_es_imagen = esImg;

    if (esImg) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          detalle.vista_previa = reader.result;
        }
      };
      reader.readAsDataURL(file);
    } else {
      detalle.vista_previa = null;
    }
  }

  resolverUrlArchivo(ruta: string | null | undefined): string {
    if (!ruta) return '';
    return ruta.startsWith('http') ? ruta : `${this.productoService.baseUploadsUrl}${ruta}`;
  }

  formatearEstado(estado: string): string {
    const etiquetas: Record<string, string> = {
      pendiente: 'Pendiente',
      enviada: 'Enviada',
      aprobada: 'Aprobada',
      en_fabricacion: 'En Fabricación',
      entregada: 'Entregada',
      rechazada: 'Rechazada',
      cancelada: 'Cancelada'
    };
    return etiquetas[estado] || estado;
  }

  formatearCanal(canal: string): string {
    const canales: Record<string, string> = {
      whatsapp: 'WhatsApp',
      web: 'Página Web',
      telefono: 'Teléfono',
      correo: 'Correo',
      presencial: 'Presencial'
    };
    return canales[canal] || canal;
  }

  private formatearMedidas(det: DetalleCotizacionForm): string {
    const dims = [det.largo.trim(), det.fondo.trim(), det.alto.trim()].filter(Boolean);
    return dims.length > 0 ? `${dims.join(' x ')} cm` : '';
  }

  private parsearMedidas(medidasRaw: string | null | undefined): { largo: string; fondo: string; alto: string } {
    if (!medidasRaw) return { largo: '', fondo: '', alto: '' };
    const limpio = medidasRaw.split('|')[0].replace(/cm$/i, '').trim();
    const partes = limpio.split(/x/i).map((p) => p.trim());
    return {
      largo: partes[0] || '',
      fondo: partes[1] || '',
      alto: partes[2] || ''
    };
  }

  private mapearDetalleAForm(detalle: any): DetalleCotizacionForm {
    const dims = this.parsearMedidas(detalle.medidas);
    return {
      id: detalle.id,
      producto_id: detalle.producto_id ?? null,
      nombre_mueble: detalle.nombre_mueble || '',
      cantidad: detalle.cantidad || 1,
      largo: dims.largo,
      fondo: dims.fondo,
      alto: dims.alto,
      material_principal: detalle.material_principal || '',
      especificaciones_material: detalle.especificaciones_material || '',
      acabado: detalle.acabado || '',
      herrajes: detalle.herrajes || '',
      observaciones: detalle.observaciones || '',
      archivo_isometrico: detalle.archivo_isometrico || null,
      archivo_es_imagen: Boolean(detalle.archivo_es_imagen),
      archivo_nuevo: null,
      vista_previa: null
    };
  }

  abrirModal(): void {
    this.editandoId = null;
    this.limpiarFormulario();
    this.mostrarModal = true;
  }

  editarCotizacion(cotizacion: CotizacionBackend): void {
    this.editandoId = cotizacion.id ?? null;
    this.nuevaCotizacion = {
      id: cotizacion.id,
      codigo: cotizacion.codigo || '',
      cliente_id: cotizacion.cliente_id ?? null,
      nombre_contacto: cotizacion.nombre_contacto || cotizacion.cliente?.nombre || '',
      telefono_contacto: cotizacion.telefono_contacto || cotizacion.cliente?.telefono || '',
      correo_contacto: cotizacion.correo_contacto || cotizacion.cliente?.correo || '',
      observaciones: cotizacion.observaciones || '',
      estado: cotizacion.estado || 'pendiente',
      canal: cotizacion.canal || 'whatsapp',
      total_estimado: cotizacion.total_estimado ?? null,
      fecha_entrega: cotizacion.fecha_entrega || null,
      detalles: cotizacion.detalles ? [...cotizacion.detalles] : []
    };

    if (cotizacion.detalles && cotizacion.detalles.length > 0) {
      this.detallesForm = cotizacion.detalles.map((d) => this.mapearDetalleAForm(d));
    } else {
      this.detallesForm = [this.crearDetalleVacio()];
    }

    this.mostrarModal = true;
  }

  cambiarEstadoRapido(cotizacion: CotizacionBackend, nuevoEstado: CotizacionBackend['estado']): void {
    if (!cotizacion.id || cotizacion.estado === nuevoEstado) return;
    this.cotizacionService.actualizar(cotizacion.id, { estado: nuevoEstado }).subscribe({
      next: () => this.cargarCotizaciones(),
      error: (err) => alert(err.error?.message || 'Error al actualizar estado de la cotización')
    });
  }

  eliminarCotizacion(cotizacion: CotizacionBackend): void {
    if (!cotizacion.id) return;

    const confirmacion = confirm(
      `¿Estás seguro de que deseas eliminar la cotización "${cotizacion.codigo || 'COT-' + cotizacion.id}"?`
    );
    if (confirmacion) {
      this.cotizacionService.eliminar(cotizacion.id).subscribe({
        next: () => this.cargarCotizaciones(),
        error: (err) => alert(err.error?.message || 'Error al eliminar la cotización')
      });
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.limpiarFormulario();
  }

  guardarCotizacion(): void {
    const partidasValidas = this.detallesForm.filter((d) => d.nombre_mueble.trim());
    if (partidasValidas.length === 0) {
      alert('Por favor ingresa al menos un mueble a cotizar.');
      return;
    }

    const nombreContacto = this.nuevaCotizacion.nombre_contacto?.trim() || '';
    const telefonoContacto = this.nuevaCotizacion.telefono_contacto?.trim() || '';
    const correoContacto = this.nuevaCotizacion.correo_contacto?.trim() || '';

    if (nombreContacto.length < 2) {
      alert('Por favor ingresa un nombre de contacto válido (mínimo 2 caracteres).');
      return;
    }

    if (!telefonoContacto || !correoContacto) {
      alert('El teléfono y el correo electrónico del cliente son obligatorios.');
      return;
    }

    const detallesPayload: any[] = partidasValidas.map((d) => ({
      ...(d.id ? { id: d.id } : {}),
      producto_id: d.producto_id ? Number(d.producto_id) : null,
      nombre_mueble: d.nombre_mueble.trim(),
      cantidad: Number(d.cantidad) || 1,
      medidas: this.formatearMedidas(d) || null,
      material_principal: d.material_principal.trim() || null,
      especificaciones_material: d.especificaciones_material.trim() || null,
      acabado: d.acabado.trim() || null,
      herrajes: d.herrajes.trim() || null,
      observaciones: d.observaciones.trim() || null
    }));

    const datosObjeto: any = {
      cliente_id: this.nuevaCotizacion.cliente_id ? Number(this.nuevaCotizacion.cliente_id) : null,
      nombre_contacto: nombreContacto,
      telefono_contacto: telefonoContacto,
      correo_contacto: correoContacto,
      observaciones: this.nuevaCotizacion.observaciones?.trim() || null,
      estado: this.nuevaCotizacion.estado,
      canal: this.nuevaCotizacion.canal,
      total_estimado:
        this.nuevaCotizacion.total_estimado !== null &&
        this.nuevaCotizacion.total_estimado !== undefined &&
        String(this.nuevaCotizacion.total_estimado) !== ''
          ? Number(this.nuevaCotizacion.total_estimado)
          : null,
      fecha_entrega: this.nuevaCotizacion.fecha_entrega || null,
      detalles: detallesPayload as CotizacionDetalleBackend[]
    };

    if (this.editandoId !== null) {
      // PUT /:id espera JSON directo (sin FormData)
      this.cotizacionService.actualizar(this.editandoId, datosObjeto).subscribe({
        next: () => {
          this.cargarCotizaciones();
          this.cerrarModal();
        },
        error: (err) =>
          alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al actualizar la cotización')
      });
    } else {
      // POST / usa uploadCotizacion.any() + parsearCotizacion (campo 'datos' en JSON + archivos 'archivo_0', 'archivo_1'...)
      const formData = new FormData();
      formData.append('datos', JSON.stringify(datosObjeto));

      partidasValidas.forEach((d, indice) => {
        if (d.archivo_nuevo) {
          formData.append(`archivo_${indice}`, d.archivo_nuevo);
        }
      });

      this.cotizacionService.crear(formData as any).subscribe({
        next: () => {
          this.cargarCotizaciones();
          this.cerrarModal();
        },
        error: (err) =>
          alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al guardar la cotización')
      });
    }
  }

  limpiarFormulario(): void {
    this.nuevaCotizacion = this.crearModeloVacio();
    this.detallesForm = [this.crearDetalleVacio()];
  }
}