
import {
  Component,
  inject,
  HostListener
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CarritoService } from '../../carrito/carrito.service';
import { AuthService } from '../../auth/auth';

@Component({
  selector: 'app-encabezado',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './encabezado.html',
  styleUrl: './encabezado.css'
})
export class Encabezado {

  private router = inject(Router);

  // SERVICIOS
  carrito = inject(CarritoService);
  auth = inject(AuthService);

    // CERRAR SESIÓN DEL CLIENTE
  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
  
  // BUSCADOR
  busqueda = '';

  // WHATSAPP
  telefonoWhatsApp = '523316229602';

  // ==========================================
  // CARRITO LATERAL
  // ==========================================

  carritoLateralAbierto = false;

  abrirCarritoLateral(): void {
    this.carritoLateralAbierto = true;
  }

  cerrarCarritoLateral(): void {
    this.carritoLateralAbierto = false;
  }

  // CERRAR CON LA TECLA ESCAPE
  @HostListener('document:keydown.escape')
  cerrarConEscape(): void {

    if (this.carritoLateralAbierto) {
      this.cerrarCarritoLateral();
    }

  }

  // ==========================================
  // BUSCAR PRODUCTOS
  // ==========================================

  buscar(): void {

    const texto = this.busqueda.trim();

    this.router.navigate(['/catalogo'], {
      queryParams: texto ? { q: texto } : {}
    });

  }

  // ==========================================
  // CONTACTO POR WHATSAPP
  // ==========================================

  get enlaceWhatsApp(): string {

    const mensaje =
      'Hola, buen día. Me gustaría recibir información ' +
      'sobre los muebles y servicios de Escenzza Muebles.';

    return (
      `https://wa.me/${this.telefonoWhatsApp}` +
      `?text=${encodeURIComponent(mensaje)}`
    );

  }

}
