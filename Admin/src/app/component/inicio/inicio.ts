import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Cotizacion as CotizacionService, CotizacionBackend } from '../../services/cotizacion';
import { Cliente as ClienteService } from '../../services/cliente';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class InicioComponent implements OnInit {
  pedidosActivos: number = 0;
  totalClientes: number = 0;
  todosLosPedidosActivos: CotizacionBackend[] = [];
  terminoBusqueda: string = '';

  constructor(
    private cotizacionService: CotizacionService,
    private clienteService: ClienteService
  ) {}

  ngOnInit(): void {
    this.cargarResumen();
  }

  cargarResumen(): void {
    this.cotizacionService.obtenerTodas().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          const estadosCerrados = ['entregada', 'rechazada', 'cancelada'];
          const activos = res.data.filter((p) => !estadosCerrados.includes(p.estado));
          this.pedidosActivos = activos.length;

          this.todosLosPedidosActivos = [...activos].sort((a, b) => {
            if (!a.fecha_entrega && !b.fecha_entrega) return 0;
            if (!a.fecha_entrega) return 1;
            if (!b.fecha_entrega) return -1;
            return a.fecha_entrega.localeCompare(b.fecha_entrega);
          });
        }
      }
    });

    this.clienteService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.totalClientes = res.data.length;
        }
      }
    });
  }

  get trabajosUrgentesFiltrados(): CotizacionBackend[] {
    const q = this.terminoBusqueda.toLowerCase().trim();
    if (!q) {
      return this.todosLosPedidosActivos.slice(0, 5);
    }

    return this.todosLosPedidosActivos.filter((p) => {
      const codigo = (p.codigo || `PED-${p.id}`).toLowerCase();
      const cliente = (p.cliente?.nombre || p.nombre_contacto || '').toLowerCase();
      const telefono = (p.telefono_contacto || p.cliente?.telefono || '').toLowerCase();
      const muebles = this.resumenMuebles(p).toLowerCase();
      const entrega = (p.fecha_entrega || '').toLowerCase();

      return (
        codigo.includes(q) ||
        cliente.includes(q) ||
        telefono.includes(q) ||
        muebles.includes(q) ||
        entrega.includes(q)
      );
    });
  }

  resumenMuebles(pedido: CotizacionBackend): string {
    if (!pedido.detalles || pedido.detalles.length === 0) {
      return pedido.observaciones || 'Cotización personalizada';
    }
    return pedido.detalles.map((d) => `${d.cantidad}x ${d.nombre_mueble}`).join(', ');
  }
}