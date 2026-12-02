
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-realidad-virtual',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './realidad-virtual.html',
  styleUrl: './realidad-virtual.css'
})
export class RealidadVirtual {

  // ACTIVAR SOLO CUANDO YA ESTÉ EXPORTADO
  // Y COPIADO EL JUEGO WEBGL DE UNITY
  juegoDisponible: boolean = true;

  // RUTA DONDE ESTARÁ EL JUEGO
  urlJuego: string = '/vr/escenzza-vr.html';

  // DATOS DE LA EXPERIENCIA
  nombreExperiencia = 'Escenzza Virtual';

  descripcion =
    'Explora ambientes virtuales y descubre ' +
    'cómo pueden integrarse diferentes muebles ' +
    'en un espacio digital interactivo.';

  // CONTACTO
  telefonoWhatsApp = '523316229602';

  get enlaceWhatsApp(): string {

    const mensaje =
      'Hola, buen día. Estoy interesado en la ' +
      'experiencia de realidad virtual de Escenzza ' +
      'Muebles y me gustaría recibir información.';

    return (
      `https://wa.me/${this.telefonoWhatsApp}` +
      `?text=${encodeURIComponent(mensaje)}`
    );
  }
}
