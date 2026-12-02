
import { Component } from '@angular/core';

interface Proyecto {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  imagen: string;
}

@Component({
  selector: 'app-proyectos',
  standalone: true,
  imports: [],
  templateUrl: './proyectos.html',
  styleUrl: './proyectos.css'
})
export class Proyectos {

  private telefonoWhatsApp = '523316229602';

  categoriaSeleccionada = 'Todos';

  categorias: string[] = [
    'Todos',
    'Recepciones',
    'Oficinas',
    'Personalizados'
  ];

  proyectos: Proyecto[] = [
    {
      id: 1,
      nombre: 'Recepción con acabados tipo mármol y madera',
      categoria: 'Recepciones',
      descripcion:
        'Diseño de mostrador de recepción con una combinación elegante de acabados, ideal para espacios corporativos.',
      imagen: '/imagenes/proyectos/recepcion-marmol-madera.jpeg'
    },
    {
      id: 2,
      nombre: 'Estaciones de trabajo para oficina',
      categoria: 'Oficinas',
      descripcion:
        'Distribución de estaciones de trabajo para aprovechar el espacio y favorecer la organización.',
      imagen: '/imagenes/proyectos/estaciones-trabajo-oficina.jpeg'
    },
    {
      id: 3,
      nombre: 'Fabricación de recepción curva',
      categoria: 'Personalizados',
      descripcion:
        'Proyecto de fabricación de un mostrador curvo, adaptado a los requerimientos de diseño del espacio.',
      imagen: '/imagenes/proyectos/recepcion-curva-fabricacion.jpeg'
    },
    {
      id: 4,
      nombre: 'Recepción para oficina',
      categoria: 'Recepciones',
      descripcion:
        'Mobiliario de recepción con diseño funcional y acabados adecuados para un ambiente profesional.',
      imagen: '/imagenes/proyectos/recepcion-oficina.jpeg'
    },
    {
      id: 5,
      nombre: 'Mostrador en gris y madera',
      categoria: 'Personalizados',
      descripcion:
        'Mostrador personalizado que combina tonos grises y acabados tipo madera.',
      imagen: '/imagenes/proyectos/mostrador-gris-madera.jpeg'
    },
    {
      id: 6,
      nombre: 'Mostrador de recepción curvo',
      categoria: 'Recepciones',
      descripcion:
        'Diseño de mostrador curvo para áreas de atención y recepción.',
      imagen: '/imagenes/proyectos/mostrador-recepcion-curvo.jpeg'
    }
  ];

  get proyectosFiltrados(): Proyecto[] {
    if (this.categoriaSeleccionada === 'Todos') {
      return this.proyectos;
    }

    return this.proyectos.filter(
      proyecto =>
        proyecto.categoria === this.categoriaSeleccionada
    );
  }

  seleccionarCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria;
  }

  cotizarProyecto(nombre: string): string {
    const mensaje =
      `Hola, buen día. Vi el proyecto "${nombre}" ` +
      `en la página de Escenzza Muebles y me gustaría ` +
      `solicitar información para realizar un trabajo similar.`;

    return `https://wa.me/${this.telefonoWhatsApp}?text=${encodeURIComponent(mensaje)}`;
  }

  cotizarPersonalizado(): string {
    const mensaje =
      'Hola, buen día. Me gustaría solicitar una cotización ' +
      'para un proyecto de mobiliario personalizado.';

    return `https://wa.me/${this.telefonoWhatsApp}?text=${encodeURIComponent(mensaje)}`;
  }
}
