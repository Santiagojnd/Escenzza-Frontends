import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Cliente as ClienteService, ClienteBackend } from '../../services/cliente';

export interface Cliente {
  id?: number;
  nombre: string;
  telefono: string;
  correo: string;
  destinatario: string;
  calle_numero: string;
  colonia: string;
  ciudad: string;
  estado: string;
  codigo_postal: string;
  referencias: string;
  principal: boolean;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class ClientesComponent implements OnInit {
  mostrarModal: boolean = false;
  modoEdicion: boolean = false;
  terminoBusqueda: string = '';

  readonly ciudadesSugeridas: string[] = [
    'Guadalajara',
    'Zapopan',
    'San Pedro Tlaquepaque',
    'Tonalá',
    'Tlajomulco de Zúñiga',
    'El Salto',
    'Puerto Vallarta',
    'Ciudad de México',
    'Monterrey'
  ];

  readonly estadosSugeridos: string[] = [
    'Jalisco',
    'Colima',
    'Nayarit',
    'Michoacán',
    'Guanajuato',
    'Aguascalientes',
    'Ciudad de México',
    'Nuevo León'
  ];

  nuevoCliente: Cliente = {
    nombre: '',
    telefono: '',
    correo: '',
    destinatario: '',
    calle_numero: '',
    colonia: '',
    ciudad: '',
    estado: 'Jalisco',
    codigo_postal: '',
    referencias: '',
    principal: true
  };

  listaClientes: Cliente[] = [];

  constructor(private clienteService: ClienteService) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  get clientesFiltrados(): Cliente[] {
    const q = this.terminoBusqueda.toLowerCase().trim();
    if (!q) return this.listaClientes;

    return this.listaClientes.filter((c) => {
      return (
        c.nombre.toLowerCase().includes(q) ||
        c.telefono.toLowerCase().includes(q) ||
        c.correo.toLowerCase().includes(q) ||
        c.destinatario.toLowerCase().includes(q) ||
        c.calle_numero.toLowerCase().includes(q) ||
        c.colonia.toLowerCase().includes(q) ||
        c.ciudad.toLowerCase().includes(q) ||
        c.estado.toLowerCase().includes(q) ||
        c.codigo_postal.toLowerCase().includes(q)
      );
    });
  }

  copiarNombreADestinatario(): void {
    if (this.nuevoCliente.nombre.trim()) {
      this.nuevoCliente.destinatario = this.nuevoCliente.nombre.trim();
    }
  }

  cargarClientes(): void {
    this.clienteService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.listaClientes = res.data.map((c: ClienteBackend) => {
            const dir = c.direcciones?.find((d) => d.principal) || c.direcciones?.[0];
            return {
              id: c.id,
              nombre: c.nombre,
              telefono: c.telefono || '',
              correo: c.correo || '',
              destinatario: dir?.destinatario || '',
              calle_numero: dir?.calle_numero || '',
              colonia: dir?.colonia || '',
              ciudad: dir?.ciudad || '',
              estado: dir?.estado || '',
              codigo_postal: dir?.codigo_postal || '',
              referencias: dir?.referencias || '',
              principal: dir ? dir.principal : true
            };
          });
        }
      },
      error: (err) => console.error('Error al cargar clientes:', err)
    });
  }

  abrirModalNuevo(): void {
    this.modoEdicion = false;
    this.limpiarFormulario();
    this.mostrarModal = true;
  }

  abrirModalEditar(cliente: Cliente): void {
    this.modoEdicion = true;
    this.nuevoCliente = { ...cliente };
    this.mostrarModal = true;
  }

  eliminarCliente(cliente: Cliente): void {
    if (!cliente.id) return;

    const confirmacion = confirm(`¿Estás seguro de que deseas eliminar a "${cliente.nombre}"?`);
    if (confirmacion) {
      this.clienteService.eliminar(cliente.id).subscribe({
        next: () => this.cargarClientes(),
        error: (err) => alert(err.error?.message || 'Error al eliminar cliente')
      });
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.limpiarFormulario();
  }

  guardarCliente(): void {
    if (!this.nuevoCliente.nombre || !this.nuevoCliente.telefono) {
      alert('Por favor completa al menos el nombre y el teléfono.');
      return;
    }

    const payload: Record<string, unknown> = {
      nombre: this.nuevoCliente.nombre.trim(),
      telefono: this.nuevoCliente.telefono.trim(),
      correo: this.nuevoCliente.correo.trim() || null,
      destinatario: this.nuevoCliente.destinatario.trim() || null,
      calle_numero: this.nuevoCliente.calle_numero.trim() || null,
      colonia: this.nuevoCliente.colonia.trim() || null,
      ciudad: this.nuevoCliente.ciudad.trim() || null,
      estado: this.nuevoCliente.estado.trim() || null,
      codigo_postal: this.nuevoCliente.codigo_postal.trim() || null,
      referencias: this.nuevoCliente.referencias.trim() || null,
      principal: this.nuevoCliente.principal
    };

    if (this.modoEdicion && this.nuevoCliente.id) {
      this.clienteService.actualizar(this.nuevoCliente.id, payload).subscribe({
        next: () => {
          this.cargarClientes();
          this.cerrarModal();
        },
        error: (err) => alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al actualizar cliente')
      });
    } else {
      this.clienteService.crear(payload).subscribe({
        next: () => {
          this.cargarClientes();
          this.cerrarModal();
        },
        error: (err) => alert(err.error?.data?.[0]?.message || err.error?.message || 'Error al guardar cliente')
      });
    }
  }

  limpiarFormulario(): void {
    this.nuevoCliente = {
      nombre: '',
      telefono: '',
      correo: '',
      destinatario: '',
      calle_numero: '',
      colonia: '',
      ciudad: '',
      estado: 'Jalisco',
      codigo_postal: '',
      referencias: '',
      principal: true
    };
  }
}