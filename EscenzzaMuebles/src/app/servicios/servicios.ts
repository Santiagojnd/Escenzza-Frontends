
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Servicio {
  id: number;
  numero: string;
  nombre: string;
  subtitulo: string;
  descripcion: string;
  imagen: string;
  notaImagen: string;
  caracteristicas: string[];
}

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './servicios.html',
  styleUrl: './servicios.css'
})
export class Servicios {

  private telefonoWhatsApp = '523316229602';

  servicios: Servicio[] = [
    {
      id: 1,
      numero: '01',
      nombre: 'Render y visualización de muebles',
      subtitulo: 'Visualiza tu proyecto antes de realizarlo',
      descripcion:
        'Creamos una representación visual del mobiliario ' +
        'para que el cliente tenga una idea de cómo quedaría ' +
        'su mueble dentro del espacio donde desea colocarlo. ' +
        'Esto permite revisar el diseño, la distribución ' +
        'y la apariencia general del proyecto.',

      imagen:
        '/imagenes/proyectos/recepcion-marmol-madera.jpeg',

      notaImagen:
        'Fotografía de referencia de un proyecto realizado.',

      caracteristicas: [
        'Visualización del diseño del mueble',
        'Referencia de cómo quedaría en el espacio',
        'Revisión de distribución y apariencia',
        'Posibilidad de comentar ajustes del diseño'
      ]
    },
    {
      id: 2,
      numero: '02',
      nombre: 'Toma de medidas reales en sitio',
      subtitulo: 'Diseños adaptados a las dimensiones reales',
      descripcion:
        'Realizamos la toma de medidas en el espacio ' +
        'donde se colocará el mobiliario, con el objetivo ' +
        'de obtener dimensiones reales que permitan ' +
        'planear correctamente la fabricación ' +
        'y la instalación del mueble.',

      imagen:
        '/imagenes/planos/plano-escritorio-l.jpeg',

      notaImagen:
        'Plano técnico ilustrativo de las dimensiones de un mueble.',

      caracteristicas: [
        'Medición del espacio disponible',
        'Verificación de largo, ancho y altura',
        'Revisión de la distribución del lugar',
        'Consideración de las condiciones del espacio'
      ]
    },
    {
      id: 3,
      numero: '03',
      nombre: 'Instalación de mobiliario',
      subtitulo: 'Montaje y colocación en tu espacio',
      descripcion:
        'Ofrecemos el servicio de instalación de muebles ' +
        'para que el mobiliario quede colocado y adaptado ' +
        'al espacio de acuerdo con las características ' +
        'y necesidades de cada proyecto.',

      imagen:
        '/imagenes/proyectos/estaciones-trabajo-oficina.jpeg',

      notaImagen:
        'Fotografía de referencia de mobiliario para oficinas.',

      caracteristicas: [
        'Montaje de mobiliario',
        'Colocación en el espacio correspondiente',
        'Ajustes necesarios durante la instalación',
        'Revisión de la colocación del mueble'
      ]
    },
    {
      id: 4,
      numero: '04',
      nombre: 'Garantía de nuestros trabajos',
      subtitulo: 'Respaldo para tu mobiliario',
      descripcion:
        'En Escenzza Muebles ofrecemos garantía ' +
        'en nuestros trabajos de acuerdo con las ' +
        'condiciones establecidas para cada proyecto. ' +
        'El cliente podrá conocer los términos y ' +
        'la cobertura correspondiente a su mobiliario.',

      imagen:
        '/imagenes/productos/credenza-madera.jpeg',

      notaImagen:
        'Fotografía de referencia de mobiliario Escenzza.',

      caracteristicas: [
        'Información sobre la garantía aplicable',
        'Condiciones establecidas para cada proyecto',
        'Orientación sobre la cobertura',
        'Atención a consultas relacionadas con la garantía'
      ]
    }
  ];

  // INFORMACIÓN DE CADA SERVICIO
  consultarServicio(nombre: string): string {

    const mensaje =
      `Hola, buen día. Estoy visitando la página ` +
      `de Escenzza Muebles y me interesa el servicio: ` +
      `${nombre}. ¿Podrían proporcionarme información ` +
      `sobre los requisitos, disponibilidad y costos?`;

    return (
      `https://wa.me/${this.telefonoWhatsApp}` +
      `?text=${encodeURIComponent(mensaje)}`
    );
  }

  // ASESORÍA GENERAL
  solicitarAsesoria(): string {

    const mensaje =
      'Hola, buen día. Tengo un proyecto de mobiliario ' +
      'y me gustaría conocer sus servicios de render, ' +
      'toma de medidas en sitio, instalación y garantía.';

    return (
      `https://wa.me/${this.telefonoWhatsApp}` +
      `?text=${encodeURIComponent(mensaje)}`
    );
  }
}
