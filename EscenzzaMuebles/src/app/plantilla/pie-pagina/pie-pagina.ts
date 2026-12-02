
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pie-pagina',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pie-pagina.html',
  styleUrl: './pie-pagina.css'
})
export class PiePagina {

  anioActual = new Date().getFullYear();

  telefonoOficina = '3336063834';
  celular = '3316229602';

  correo = 'escenzza.mueble@gmail.com';

  direccion =
    'Privada Panamá 985-B, Tlaquepaque, Jalisco, México';



  // WHATSAPP ESCENZZA
  get enlaceWhatsApp(): string {

    const mensaje =
      'Hola, buen día. Me gustaría recibir ' +
      'información sobre Escenzza Muebles.';

    return (
      'https://wa.me/523316229602?text=' +
      encodeURIComponent(mensaje)
    );
  }

  // UBICACIÓN DE LA EMPRESA
  get enlaceUbicacion(): string {

    return (
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(this.direccion)
    );
  }

}
