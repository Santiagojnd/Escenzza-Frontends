
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './contacto.html',
  styleUrl: './contacto.css'
})
export class Contacto {

  // INFORMACIÓN DE ESCENZZA MUEBLES

  nombreEmpresa = 'Escenzza Muebles';

  direccion = 'Privada Panamá 985-B, Tlaquepaque, Jalisco, México';

  telefonoOficina = '3336063834';

  celular = '3316229602';

  correo = 'escenzza.mueble@gmail.com';

  // ENLACES PARA CONTACTAR
  get enlaceTelefonoOficina(): string {
    return 'tel:+52' + this.telefonoOficina;
  }

  get enlaceCelular(): string {
    return 'tel:+52' + this.celular;
  }

  get enlaceCorreo(): string {
    return 'mailto:' + this.correo;
  }

  // WHATSAPP DE LA EMPRESA
  get enlaceWhatsApp(): string {

    const mensaje =
      'Hola, buen día. Me comunico desde la página ' +
      'de Escenzza Muebles. Me gustaría recibir ' +
      'información sobre sus muebles y servicios.';

    return (
      'https://wa.me/52' +
      this.celular +
      '?text=' +
      encodeURIComponent(mensaje)
    );
  }

  // UBICACIÓN EN GOOGLE MAPS
  get enlaceUbicacion(): string {

    return (
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(this.direccion)
    );
  }

  // CONSULTAR COTIZACIÓN
  get enlaceCotizacion(): string {

    const mensaje =
      'Hola, buen día. Me gustaría solicitar ' +
      'información sobre una cotización ' +
      'de mobiliario con Escenzza Muebles.';

    return (
      'https://wa.me/52' +
      this.celular +
      '?text=' +
      encodeURIComponent(mensaje)
    );
  }

}
