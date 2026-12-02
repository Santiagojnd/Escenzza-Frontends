
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../auth/auth';

interface PerfilCliente {
  nombre: string;
  telefono: string;
  correo: string;
  direccion: string;
  lugar: string;
  foto: string;
}

@Component({
  selector: 'app-usuario',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './usuario.html',
  styleUrl: './usuario.css'
})
export class Usuario implements OnInit {

  private claveLocal = 'escenzza-perfil-demo';

  private datosDireccionActual = {
    colonia: null as string | null,
    codigo_postal: null as string | null,
    referencias: null as string | null
  };

  perfil: PerfilCliente = {
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
    lugar: '',
    foto: ''
  };

  intentoGuardar = false;
  perfilGuardado = false;
  mensajeError = '';
  mensajeExito = '';
  cargando = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    await this.cargarPerfil();
  }

  async cargarPerfil(): Promise<void> {
    const token = this.auth.obtenerToken();
    const usuario = this.auth.obtenerUsuario();

    if (!token || !usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargando = true;
    this.mensajeError = '';

    try {
      // Obtener los datos del usuario autenticado.
      const respuesta = await fetch(
        'https://muebleria-9blk.onrender.com/auth/perfil',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(
          resultado.message || 'No se pudo obtener el perfil'
        );
      }

      const cliente = resultado.data;

      // Obtener los datos completos del cliente y sus direcciones.
      const respuestaCliente = await fetch(
        `https://muebleria-9blk.onrender.com/cliente/${cliente.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const resultadoCliente = await respuestaCliente.json();

      if (!respuestaCliente.ok || !resultadoCliente.success) {
        throw new Error(
          resultadoCliente.message ||
          'No se pudieron cargar los datos del cliente'
        );
      }

      const datosCliente = resultadoCliente.data;

      // Buscar primero la dirección principal.
      const direccionPrincipal =
        datosCliente.direcciones?.find(
          (direccion: any) => direccion.principal
        ) || datosCliente.direcciones?.[0];

      // Cargar información personal.
      this.perfil.nombre = datosCliente.nombre || '';
      this.perfil.telefono = datosCliente.telefono || '';
      this.perfil.correo = datosCliente.correo || '';

      // Cargar calle y número.
      this.perfil.direccion =
        direccionPrincipal?.calle_numero || '';

      // Mostrar ciudad y estado en el campo lugar.
      this.perfil.lugar = [
        direccionPrincipal?.ciudad,
        direccionPrincipal?.estado
      ].filter(Boolean).join(', ');

      // Conservar los demás datos de la dirección.
      this.datosDireccionActual = {
        colonia: direccionPrincipal?.colonia || null,
        codigo_postal: direccionPrincipal?.codigo_postal || null,
        referencias: direccionPrincipal?.referencias || null
      };

      // Recuperar fotografía guardada en este navegador.
      const fotoGuardada = localStorage.getItem(this.claveLocal);

      if (fotoGuardada) {
        try {
          const datosLocales = JSON.parse(fotoGuardada);
          this.perfil.foto = datosLocales.foto || '';
        } catch {
          this.perfil.foto = '';
        }
      }

    } catch (error: any) {
      this.mensajeError =
        error.message || 'Error al cargar el perfil';
    } finally {
      this.cargando = false;
    }
  }

  seleccionarFoto(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) return;

    const formatosPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
      this.mensajeError =
        'Selecciona una imagen JPG, PNG o WEBP.';
      input.value = '';
      return;
    }

    if (archivo.size > 1024 * 1024) {
      this.mensajeError =
        'La imagen no debe superar 1 MB.';
      input.value = '';
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      this.perfil.foto = lector.result as string;
      this.perfilGuardado = false;
      this.mensajeError = '';
      this.mensajeExito = '';
    };

    lector.readAsDataURL(archivo);
  }

  quitarFoto(): void {
    this.perfil.foto = '';
    this.perfilGuardado = false;
    this.mensajeExito = '';
  }

  async guardarPerfil(formulario: NgForm): Promise<void> {
    this.intentoGuardar = true;
    this.mensajeError = '';
    this.mensajeExito = '';
    this.perfilGuardado = false;

    if (formulario.invalid) {
      this.mensajeError =
        'Revisa los campos obligatorios.';
      return;
    }

    const token = this.auth.obtenerToken();
    const usuario = this.auth.obtenerUsuario();

    if (!token || !usuario) {
      this.router.navigate(['/login']);
      return;
    }

    // Separar ciudad y estado.
    const partesLugar = this.perfil.lugar
      .split(',')
      .map(parte => parte.trim());

    const [ciudad, estado] = partesLugar;

    // Preparar información para el backend.
    const datos = {
      nombre: this.perfil.nombre.trim(),
      telefono: this.perfil.telefono.trim(),
      calle_numero: this.perfil.direccion.trim(),

      colonia: this.datosDireccionActual.colonia,
      ciudad: ciudad || '',
      estado: estado || '',

      codigo_postal: this.datosDireccionActual.codigo_postal,
      referencias: this.datosDireccionActual.referencias,

      destinatario: this.perfil.nombre.trim(),
      principal: true
    };

    if (!datos.nombre || !datos.calle_numero) {
      this.mensajeError =
        'El nombre y la dirección son obligatorios.';
      return;
    }

    this.cargando = true;

    try {
      const respuesta = await fetch(
        `https://muebleria-9blk.onrender.com/cliente/${usuario.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(datos)
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(
          resultado.message ||
          'No se pudieron guardar los cambios'
        );
      }

      // Guardar fotografía únicamente en este navegador.
      localStorage.setItem(
        this.claveLocal,
        JSON.stringify({
          foto: this.perfil.foto
        })
      );

      this.perfilGuardado = true;
      this.mensajeExito =
        'Tu perfil se actualizó correctamente.';

      formulario.form.markAsPristine();

    } catch (error: any) {
      this.mensajeError =
        error.message || 'Error al guardar el perfil';
    } finally {
      this.cargando = false;
    }
  }
}
