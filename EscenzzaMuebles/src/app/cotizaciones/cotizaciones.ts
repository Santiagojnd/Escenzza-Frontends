
import {
  Component,
  OnDestroy
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../auth/auth';

interface MuebleCotizacion {
  id: number;
  tipoMueble: string;

  largoCm: number | null;
  anchoCm: number | null;
  altoCm: number | null;

  materialPrincipal: string;
  especificacionesMaterial: string;
  acabado: string;
  herrajes: string;

  cantidad: number;
  observaciones: string;

  archivoIsometrico: File | null;
  urlArchivo: string | null;
  esImagen: boolean;
  errorArchivo: string;
}

interface TipoMueble {
  nombre: string;
  imagen: string;
}

@Component({
  selector: 'app-cotizaciones',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './cotizaciones.html',
  styleUrl: './cotizaciones.css'
})
export class Cotizaciones implements OnDestroy {

  private readonly telefonoWhatsApp = '523316229602';
  private readonly apiUrl = 'https://muebleria-9blk.onrender.com/cotizacion';

  private siguienteId = 1;

  nombreCliente = '';
  telefonoCliente = '';
  correoCliente = '';

  intentoEnviar = false;
  enviando = false;
  errorEnvio = '';

  muebles: MuebleCotizacion[] = [];
  muebleActivoId: number | null = null;

  // TIPOS DE MUEBLES
  tiposMuebles: TipoMueble[] = [
    {
      nombre: 'Escritorio',
      imagen: '/imagenes/productos/escritorio-l-cajonera.jpeg'
    },
    {
      nombre: 'Mesa de reuniones',
      imagen: '/imagenes/productos/mesa-reuniones-vidrio.jpeg'
    },
    {
      nombre: 'Credenza',
      imagen: '/imagenes/productos/credenza-madera.jpeg'
    },
    {
      nombre: 'Librero',
      imagen: '/imagenes/productos/librero-modular.jpeg'
    },
    {
      nombre: 'Mueble para televisión',
      imagen: '/imagenes/productos/centro-entretenimiento.jpeg'
    },
    {
      nombre: 'Mostrador de recepción',
      imagen: '/imagenes/proyectos/recepcion-marmol-madera.jpeg'
    },
    {
      nombre: 'Estación de trabajo',
      imagen: '/imagenes/proyectos/estaciones-trabajo-oficina.jpeg'
    },
    {
      nombre: 'Gabinete de almacenamiento',
      imagen: '/imagenes/productos/gabinete-almacenamiento.jpeg'
    },
    {
      nombre: 'Mesa de servicio',
      imagen: '/imagenes/planos/plano-mesa-servicio.jpeg'
    },
    {
      nombre: 'Otro mueble personalizado',
      imagen: '/imagenes/proyectos/mostrador-gris-madera.jpeg'
    }
  ];

  // MATERIALES DISPONIBLES
  materiales: string[] = [
    'Melamina',
    'MDF',
    'Madera',
    'Metal',
    'Vidrio',
    'Combinación de materiales',
    'Otro'
  ];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.agregarMueble();
  }

  // AGREGAR OTRO MUEBLE
  agregarMueble(): void {

    const nuevo: MuebleCotizacion = {
      id: this.siguienteId++,
      tipoMueble: '',

      largoCm: null,
      anchoCm: null,
      altoCm: null,

      materialPrincipal: '',
      especificacionesMaterial: '',
      acabado: '',
      herrajes: '',

      cantidad: 1,
      observaciones: '',

      archivoIsometrico: null,
      urlArchivo: null,
      esImagen: false,
      errorArchivo: ''
    };

    this.muebles.push(nuevo);
    this.muebleActivoId = nuevo.id;
  }

  // ELIMINAR MUEBLE
  eliminarMueble(id: number): void {

    if (this.muebles.length <= 1 || this.enviando) {
      return;
    }

    const encontrado = this.muebles.find(
      mueble => mueble.id === id
    );

    if (encontrado) {
      this.liberarArchivo(encontrado);
    }

    this.muebles = this.muebles.filter(
      mueble => mueble.id !== id
    );

    if (this.muebleActivoId === id) {
      this.muebleActivoId =
        this.muebles[this.muebles.length - 1].id;
    }
  }

  seleccionarMueble(id: number): void {
    this.muebleActivoId = id;
  }

  // IMAGEN DEL TIPO DE MUEBLE
  obtenerImagen(tipoMueble: string): string {

    const encontrado = this.tiposMuebles.find(
      tipo => tipo.nombre === tipoMueble
    );

    return encontrado?.imagen ??
      '/imagenes/proyectos/mostrador-gris-madera.jpeg';
  }

  get muebleActivo(): MuebleCotizacion | undefined {
    return this.muebles.find(
      mueble => mueble.id === this.muebleActivoId
    );
  }

  get imagenPrincipal(): string {

    const activo = this.muebleActivo;

    if (activo?.esImagen && activo.urlArchivo) {
      return activo.urlArchivo;
    }

    return this.obtenerImagen(activo?.tipoMueble ?? '');
  }

  get cantidadTotal(): number {
    return this.muebles.reduce(
      (total, mueble) =>
        total + (Number(mueble.cantidad) || 0),
      0
    );
  }

  // SELECCIONAR ARCHIVO ISOMÉTRICO
  seleccionarArchivo(
    evento: Event,
    mueble: MuebleCotizacion
  ): void {

    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    this.liberarArchivo(mueble);
    mueble.errorArchivo = '';

    const tiposPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf'
    ];

    const tamanoMaximo = 10 * 1024 * 1024;

    if (!tiposPermitidos.includes(archivo.type)) {

      mueble.errorArchivo =
        'Solo se permiten archivos JPG, PNG, WEBP o PDF.';

      input.value = '';
      return;
    }

    if (
      archivo.size === 0 ||
      archivo.size > tamanoMaximo
    ) {

      mueble.errorArchivo =
        'El archivo debe tener contenido y pesar máximo 10 MB.';

      input.value = '';
      return;
    }

    mueble.archivoIsometrico = archivo;
    mueble.urlArchivo = URL.createObjectURL(archivo);
    mueble.esImagen = archivo.type.startsWith('image/');

    this.muebleActivoId = mueble.id;
  }

  // QUITAR EL ARCHIVO SELECCIONADO
  quitarArchivo(
    mueble: MuebleCotizacion,
    input: HTMLInputElement
  ): void {

    this.liberarArchivo(mueble);

    mueble.errorArchivo = '';
    input.value = '';
  }

  private liberarArchivo(mueble: MuebleCotizacion): void {

    if (mueble.urlArchivo) {
      URL.revokeObjectURL(mueble.urlArchivo);
    }

    mueble.archivoIsometrico = null;
    mueble.urlArchivo = null;
    mueble.esImagen = false;
  }

  // VALIDAR MEDIDAS REALES
  private medidaValida(valor: number | null): boolean {
    return (
      typeof valor === 'number' &&
      Number.isFinite(valor) &&
      valor > 0
    );
  }

  // VALIDAR CORREO
  private correoValido(): boolean {

    const correo = this.correoCliente.trim();

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  }

  // VALIDAR TELÉFONO
  private telefonoValido(): boolean {

    const telefono = this.telefonoCliente.replace(/\D/g, '');

    return telefono.length >= 10 && telefono.length <= 15;
  }

  // VALIDAR COTIZACIÓN COMPLETA
  get cotizacionValida(): boolean {

    if (this.nombreCliente.trim().length < 2) {
      return false;
    }

    if (this.nombreCliente.trim().length > 100) {
      return false;
    }

    if (!this.telefonoValido()) {
      return false;
    }

    if (!this.correoValido()) {
      return false;
    }

    if (this.muebles.length === 0) {
      return false;
    }

    return this.muebles.every(mueble =>

      mueble.tipoMueble.trim() !== '' &&

      this.medidaValida(mueble.largoCm) &&
      this.medidaValida(mueble.anchoCm) &&
      this.medidaValida(mueble.altoCm) &&

      mueble.materialPrincipal.trim() !== '' &&

      mueble.especificacionesMaterial.trim().length >= 10 &&

      Number.isInteger(Number(mueble.cantidad)) &&
      Number(mueble.cantidad) >= 1 &&
      Number(mueble.cantidad) <= 10000

    );
  }

  // CONSTRUIR LOS DATOS DE LA COTIZACIÓN
  private construirDatosCotizacion() {

    return {
      nombre_contacto: this.nombreCliente.trim(),

      telefono_contacto: this.telefonoCliente.trim(),

      correo_contacto: this.correoCliente.trim(),

      detalles: this.muebles.map(mueble => ({
        nombre_mueble: mueble.tipoMueble.trim(),

        cantidad: Number(mueble.cantidad),

        medidas:
          `Largo: ${mueble.largoCm} cm; ` +
          `Ancho: ${mueble.anchoCm} cm; ` +
          `Alto: ${mueble.altoCm} cm`,

        material_principal: mueble.materialPrincipal.trim(),

        especificaciones_material:
          mueble.especificacionesMaterial.trim(),

        acabado: mueble.acabado.trim(),

        herrajes: mueble.herrajes.trim(),

        observaciones: mueble.observaciones.trim()
      }))
    };
  }

  // CONSTRUIR FORM DATA CON LOS DATOS Y ARCHIVOS
  private construirFormData(): FormData {

    const formData = new FormData();

    const datos = this.construirDatosCotizacion();

    formData.append('datos', JSON.stringify(datos));

    this.muebles.forEach((mueble, index) => {

      if (mueble.archivoIsometrico) {

        formData.append(
          `archivo_${index}`,
          mueble.archivoIsometrico,
          mueble.archivoIsometrico.name
        );

      }

    });

    return formData;
  }

  // CONSTRUIR MENSAJE PARA WHATSAPP
  private construirMensajeWhatsApp(): string {

    const detalle = this.muebles.map(
      (mueble, index) => {

        return [
          `MUEBLE ${index + 1}`,
          `Tipo: ${mueble.tipoMueble}`,
          `Cantidad: ${mueble.cantidad}`,
          '',
          'MEDIDAS REALES:',
          `Largo: ${mueble.largoCm} cm`,
          `Ancho: ${mueble.anchoCm} cm`,
          `Alto: ${mueble.altoCm} cm`,
          '',
          'MATERIALES:',
          `Material principal: ${mueble.materialPrincipal}`,
          `Especificaciones: ${mueble.especificacionesMaterial.trim()}`,
          `Acabados: ${mueble.acabado.trim() || 'Por confirmar'}`,
          `Herrajes: ${mueble.herrajes.trim() || 'Por confirmar'}`,
          '',
          `Archivo: ${mueble.archivoIsometrico?.name || 'Sin archivo adjunto'}`,
          `Observaciones: ${mueble.observaciones.trim() || 'Sin observaciones'}`
        ].join('\n');

      }
    ).join('\n\n-----------------------\n\n');

    return [
      'Hola, buen día.',
      'He registrado una solicitud de cotización en Escenzza Muebles.',
      '',
      `Cliente: ${this.nombreCliente.trim()}`,
      `Teléfono: ${this.telefonoCliente.trim()}`,
      `Correo: ${this.correoCliente.trim()}`,
      `Modelos solicitados: ${this.muebles.length}`,
      `Total de piezas: ${this.cantidadTotal}`,
      '',
      detalle,
      '',
      'La información y los archivos adjuntos fueron enviados mediante el formulario.',
      '',
      '¿Podrían revisar mi solicitud para proporcionarme un presupuesto?',
      'Muchas gracias.'
    ].join('\n');
  }

  // ENVIAR COTIZACIÓN AL BACKEND
  enviarCotizacion(): void {

    this.intentoEnviar = true;
    this.errorEnvio = '';

    if (this.enviando) {
      return;
    }

    if (!this.cotizacionValida) {
      this.errorEnvio =
        'Revisa los datos de contacto y los campos obligatorios de cada mueble.';
      return;
    }

    this.enviando = true;

    const formData = this.construirFormData();

    const token = this.authService.obtenerToken();

    let headers = new HttpHeaders();

    if (token) {
      headers = headers.set(
        'Authorization',
        `Bearer ${token}`
      );
    }

    this.http.post<any>(
      this.apiUrl,
      formData,
      { headers }
    ).subscribe({

      next: (respuesta) => {

        this.enviando = false;

        if (respuesta?.success === false) {
          this.errorEnvio =
            respuesta.message ||
            'El servidor no confirmó el registro de la cotización.';
          return;
        }

        // Solo se abre WhatsApp después de recibir
        // una respuesta exitosa del servidor.
        const mensaje = this.construirMensajeWhatsApp();

        const enlace =
          `https://wa.me/${this.telefonoWhatsApp}` +
          `?text=${encodeURIComponent(mensaje)}`;

        window.location.href = enlace;

      },

      error: (error: HttpErrorResponse) => {

        this.enviando = false;

        if (error.status === 0) {

          this.errorEnvio =
            'No fue posible conectar con el servidor. ' +
            'Verifica que el backend esté funcionando.';

        } else {

          this.errorEnvio =
            error.error?.message ||
            'No se pudo guardar la cotización. Intenta nuevamente.';

        }

        console.error(
          'Error al guardar cotización:',
          error
        );

      }

    });
  }

  // LIMPIAR LA COTIZACIÓN
  limpiarFormulario(): void {

    if (this.enviando) {
      return;
    }

    for (const mueble of this.muebles) {
      this.liberarArchivo(mueble);
    }

    this.nombreCliente = '';
    this.telefonoCliente = '';
    this.correoCliente = '';

    this.muebles = [];
    this.muebleActivoId = null;

    this.siguienteId = 1;
    this.intentoEnviar = false;
    this.errorEnvio = '';

    this.agregarMueble();
  }

  ngOnDestroy(): void {

    for (const mueble of this.muebles) {
      this.liberarArchivo(mueble);
    }
  }
}
