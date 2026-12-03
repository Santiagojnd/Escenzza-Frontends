import {
  Component,
  inject,
  HostListener
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

import { CarritoService } from '../../carrito/carrito.service';
import { AuthService } from '../../auth/auth';

@Component({
  selector: 'app-encabezado',
  standalone: true,
  imports: [RouterLink],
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

}