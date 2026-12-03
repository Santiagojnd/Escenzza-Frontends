import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as QRCode from 'qrcode';

// ==========================================
// INTERFACES
// ==========================================

interface SlidePortada {
  tipo: 'imagen' | 'video';
  src: string;
  subtitulo: string;
  tituloLinea1: string;
  tituloDestacado: string;
  tituloLinea2: string;
  descripcion: string;
}

interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  imagen: string;
  cantidad: string;
}

interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  imagen: string;
  etiqueta?: string;
}

interface Proyecto {
  id: number;
  nombre: string;
  descripcion: string;
  imagen: string;
  tipo: string;
}

interface Servicio {
  numero: string;
  nombre: string;
  descripcion: string;
  icono: string;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio implements OnInit, OnDestroy {

  // ==========================================
  // CARRUSEL PORTADA (IMAGEN + VIDEO)
  // ==========================================

  slideActual = 0;
  private intervaloCarrusel: ReturnType<typeof setInterval> | null = null;

  slidesPortada: SlidePortada[] = [
    {
      tipo: 'imagen',
      src: '/imagenes/proyectos/recepcion-marmol-madera.jpeg',
      subtitulo: 'Escenzza Muebles',
      tituloLinea1: 'Un mismo',
      tituloDestacado: 'aliado',
      tituloLinea2: 'para todos tus espacios.',
      descripcion:
        'Fabricamos, distribuimos e instalamos mobiliario ' +
        'para hogares y oficinas. Diseños funcionales, ' +
        'modernos y personalizados.'
    },
    {
      tipo: 'video',
      src: '/video/escenzza-presentacion.mp4',
      subtitulo: 'Fabricación a medida',
      tituloLinea1: 'Diseño y',
      tituloDestacado: 'calidad',
      tituloLinea2: 'en cada detalle.',
      descripcion:
        'Conoce nuestros procesos de fabricación, materiales ' +
        'e instalaciones realizadas para hogares y empresas.'
    }
  ];

  iniciarCarrusel(): void {
    this.detenerCarrusel();
    this.intervaloCarrusel = setInterval(() => {
      this.siguienteSlide();
    }, 8000);
  }

  detenerCarrusel(): void {
    if (this.intervaloCarrusel) {
      clearInterval(this.intervaloCarrusel);
      this.intervaloCarrusel = null;
    }
  }

  siguienteSlide(): void {
    this.slideActual = (this.slideActual + 1) % this.slidesPortada.length;
  }

  anteriorSlide(): void {
    this.slideActual =
      (this.slideActual - 1 + this.slidesPortada.length) %
      this.slidesPortada.length;
  }

  irASlide(indice: number): void {
    this.slideActual = indice;
    this.iniciarCarrusel();
  }

  // ==========================================
  // REALIDAD AUMENTADA
  // ==========================================

  aplicacionArDisponible = false;
  urlPlayStoreAr = '';
  qrPlayStoreAr: string | null = null;

  ngOnInit(): void {
    void this.generarQrPlayStore();
    this.iniciarCarrusel();
  }

  ngOnDestroy(): void {
    this.detenerCarrusel();
  }

  // ==========================================
  // GENERAR QR PARA GOOGLE PLAY
  // ==========================================

  async generarQrPlayStore(): Promise<void> {

    const enlace = this.urlPlayStoreAr.trim();

    if (!enlace) {
      this.qrPlayStoreAr = null;
      return;
    }

    try {

      const url = new URL(enlace);

      if (
        url.protocol !== 'https:' ||
        url.hostname !== 'play.google.com' ||
        url.pathname !== '/store/apps/details' ||
        !url.searchParams.get('id')
      ) {
        this.qrPlayStoreAr = null;
        return;
      }

      this.qrPlayStoreAr = await QRCode.toDataURL(
        enlace,
        {
          width: 240,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#111111',
            light: '#FFFFFF'
          }
        }
      );

    } catch (error) {

      this.qrPlayStoreAr = null;

      console.error(
        'No se pudo generar el código QR:',
        error
      );

    }
  }

  // ==========================================
  // REALIDAD VIRTUAL
  // ==========================================

  juegoVrDisponible = false;

  // ==========================================
  // CATEGORÍAS
  // ==========================================

  categorias: Categoria[] = [
    {
      id: 'oficina',
      nombre: 'Muebles de oficina',
      descripcion:
        'Escritorios, estaciones de trabajo ' +
        'y mobiliario ejecutivo.',
      imagen:
        '/imagenes/proyectos/estaciones-trabajo-oficina.jpeg',
      cantidad: 'Espacios de trabajo'
    },
    {
      id: 'hogar',
      nombre: 'Muebles para el hogar',
      descripcion:
        'Centros de entretenimiento, credenzas ' +
        'y muebles decorativos.',
      imagen:
        '/imagenes/productos/centro-entretenimiento.jpeg',
      cantidad: 'Diseños para el hogar'
    },
    {
      id: 'personalizados',
      nombre: 'Muebles personalizados',
      descripcion:
        'Diseños fabricados de acuerdo con cada ' +
        'espacio y necesidad.',
      imagen:
        '/imagenes/proyectos/recepcion-curva-fabricacion.jpeg',
      cantidad: 'Proyectos a medida'
    }
  ];

  // ==========================================
  // PRODUCTOS
  // ==========================================

  productos: Producto[] = [
    {
      id: 1,
      nombre: 'Escritorio en L con cajonera',
      categoria: 'Oficina',
      descripcion:
        'Escritorio en L con superficie amplia ' +
        'y cajonera integrada.',
      imagen:
        '/imagenes/productos/escritorio-l-cajonera.jpeg',
      etiqueta: 'Destacado'
    },
    {
      id: 2,
      nombre: 'Credenza de madera',
      categoria: 'Almacenamiento',
      descripcion:
        'Mueble de almacenamiento con acabado tipo madera.',
      imagen:
        '/imagenes/productos/credenza-madera.jpeg'
    },
    {
      id: 3,
      nombre: 'Librero modular',
      categoria: 'Oficina',
      descripcion:
        'Sistema de almacenamiento con diferentes ' +
        'compartimentos.',
      imagen:
        '/imagenes/productos/librero-modular.jpeg'
    },
    {
      id: 4,
      nombre: 'Centro de entretenimiento',
      categoria: 'Hogar',
      descripcion:
        'Mobiliario para televisión con espacios decorativos.',
      imagen:
        '/imagenes/productos/centro-entretenimiento.jpeg',
      etiqueta: 'Diseño personalizado'
    },
    {
      id: 5,
      nombre: 'Mesa de reuniones',
      categoria: 'Oficina',
      descripcion:
        'Mesa con cubierta de vidrio y diseño contemporáneo.',
      imagen:
        '/imagenes/productos/mesa-reuniones-vidrio.jpeg'
    },
    {
      id: 6,
      nombre: 'Gabinete de almacenamiento',
      categoria: 'Almacenamiento',
      descripcion:
        'Gabinete vertical con puertas para organizar ' +
        'documentos y objetos.',
      imagen:
        '/imagenes/productos/gabinete-almacenamiento.jpeg'
    },
    {
      id: 7,
      nombre: 'Credenza gris',
      categoria: 'Oficina',
      descripcion:
        'Credenza de acabado gris con almacenamiento cerrado.',
      imagen:
        '/imagenes/productos/credenza-gris.jpeg'
    },
    {
      id: 8,
      nombre: 'Mueble para televisión',
      categoria: 'Hogar',
      descripcion:
        'Mueble bajo de madera con compartimentos ' +
        'de almacenamiento.',
      imagen:
        '/imagenes/productos/mueble-tv-madera.jpeg'
    }
  ];

  // ==========================================
  // SERVICIOS
  // ==========================================

  servicios: Servicio[] = [
    {
      numero: '01',
      nombre: 'Fabricación',
      descripcion:
        'Desarrollamos muebles personalizados con materiales ' +
        'y acabados adaptados a cada proyecto.',
      icono: 'fabricacion'
    },
    {
      numero: '02',
      nombre: 'Distribución',
      descripcion:
        'Coordinamos la distribución de mobiliario para ' +
        'hogares, oficinas y espacios comerciales.',
      icono: 'distribucion'
    },
    {
      numero: '03',
      nombre: 'Instalación',
      descripcion:
        'Realizamos el montaje e instalación del mobiliario ' +
        'para completar cada espacio.',
      icono: 'instalacion'
    }
  ];

  // ==========================================
  // PROYECTOS REALIZADOS
  // ==========================================

  proyectos: Proyecto[] = [
    {
      id: 1,
      nombre: 'Recepción corporativa',
      descripcion:
        'Recepción con acabados tipo mármol y madera.',
      imagen:
        '/imagenes/proyectos/recepcion-marmol-madera.jpeg',
      tipo: 'Recepción'
    },
    {
      id: 2,
      nombre: 'Estaciones de trabajo',
      descripcion:
        'Área de oficina con escritorios y almacenamiento.',
      imagen:
        '/imagenes/proyectos/estaciones-trabajo-oficina.jpeg',
      tipo: 'Oficina'
    },
    {
      id: 3,
      nombre: 'Mobiliario de recepción',
      descripcion:
        'Diseño de mostrador para espacios administrativos.',
      imagen:
        '/imagenes/proyectos/recepcion-oficina.jpeg',
      tipo: 'Proyecto'
    },
    {
      id: 4,
      nombre: 'Mostrador personalizado',
      descripcion:
        'Mobiliario de recepción con cubierta de madera.',
      imagen:
        '/imagenes/proyectos/mostrador-gris-madera.jpeg',
      tipo: 'Fabricación'
    }
  ];

  // ==========================================
  // PRODUCTOS DESTACADOS
  // ==========================================

  get productosDestacados(): Producto[] {
    return this.productos.slice(0, 4);
  }

  // ==========================================
  // MOSTRAR TODOS LOS PRODUCTOS
  // ==========================================

  mostrarTodosProductos = false;

  get productosVisibles(): Producto[] {
    return this.mostrarTodosProductos
      ? this.productos
      : this.productosDestacados;
  }

  alternarProductos(): void {
    this.mostrarTodosProductos =
      !this.mostrarTodosProductos;
  }

}