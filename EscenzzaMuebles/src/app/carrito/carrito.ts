
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CarritoService } from './carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './carrito.html',
  styleUrl: './carrito.css'
})
export class Carrito {

  carrito = inject(CarritoService);

  private telefonoWhatsApp = '523316229602';

  nombreCliente = '';
  observaciones = '';

  get pedidoValido(): boolean {
    return (
      this.nombreCliente.trim().length > 0 &&
      this.carrito.productos().length > 0
    );
  }

  get enlaceWhatsApp(): string {

    const productos = this.carrito.productos();

    const detalle = productos.map(
      (producto, index) =>
        `${index + 1}. ${producto.nombre}\n` +
        `Cantidad: ${producto.cantidad}`
    ).join('\n\n');

    const mensaje = [
      'Hola, buen día.',
      'Quiero solicitar un pedido en Escenzza Muebles.',
      '',
      `Nombre: ${this.nombreCliente.trim()}`,
      '',
      'PRODUCTOS SOLICITADOS:',
      '',
      detalle,
      '',
      `Total de piezas: ${this.carrito.totalProductos()}`,
      '',
      `Observaciones: ${
        this.observaciones.trim() || 'Sin observaciones'
      }`,
      '',
      '¿Podrían confirmarme precios, disponibilidad,',
      'tiempo de entrega y opciones de instalación?',
      '',
      'Muchas gracias.'
    ].join('\n');

    return (
      `https://wa.me/${this.telefonoWhatsApp}` +
      `?text=${encodeURIComponent(mensaje)}`
    );
  }

}
