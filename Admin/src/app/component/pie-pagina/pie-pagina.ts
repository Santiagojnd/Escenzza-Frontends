import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

type TipoLegal = 'terminos' | 'privacidad' | 'confidencialidad' | 'seguridad' | 'cookies' | 'soporte';

@Component({
  selector: 'app-pie-pagina',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pie-pagina.html',
  styleUrl: './pie-pagina.css'
})
export class PiePaginaComponent {
  @Input() mostrarEnlaces: boolean = true;
  modalActivo: TipoLegal | null = null;

  private readonly textosLegales: Record<TipoLegal, { titulo: string; texto: string }> = {
    terminos: {
      titulo: 'Términos y Condiciones de Uso - Panel Administrativo',
      texto: 'El acceso a este panel de administración es exclusivo para colaboradores autorizados de ESCENZZA MUEBLES. Queda estrictamente prohibido compartir credenciales de acceso, alterar precios sin autorización o extraer bases de datos de clientes y proveedores para fines ajenos a la operación de la empresa.'
    },
    privacidad: {
      titulo: 'Aviso de Privacidad Interno',
      texto: 'ESCENZZA MUEBLES resguarda los datos personales de clientes, empleados y proveedores conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Toda consulta o exportación de información queda registrada en la bitácora de auditoría del sistema.'
    },
    confidencialidad: {
      titulo: 'Política de Confidencialidad',
      texto: 'La información financiera, márgenes de utilidad, costos de fabricación, listas de proveedores y estrategias comerciales mostradas en esta plataforma constituyen información confidencial y propiedad intelectual de ESCENZZA MUEBLES.'
    },
    seguridad: {
      titulo: 'Seguridad y Auditoría de Datos',
      texto: 'Todas las acciones realizadas dentro del sistema (creación, edición y eliminación de registros) están vinculadas a su usuario y dirección IP. Recuerde cerrar sesión al finalizar su jornada o al alejarse de su equipo de trabajo.'
    },
    cookies: {
      titulo: 'Uso de Cookies y Almacenamiento Local',
      texto: 'Este panel utiliza tokens de sesión y almacenamiento local estrictamente necesarios para mantener su autenticación activa y conservar sus preferencias de visualización.'
    },
    soporte: {
      titulo: 'Soporte Técnico y Reporte de Incidencias',
      texto: 'Si detecta algún error en el inventario, fallas al guardar pedidos o problemas de permisos, envíe una captura de pantalla al correo soporte@escenzzamuebles.com indicando su usuario y el módulo afectado.'
    }
  };

  get contenidoActual() {
    return this.modalActivo ? this.textosLegales[this.modalActivo] : { titulo: '', texto: '' };
  }

  abrirModal(tipo: TipoLegal): void {
    this.modalActivo = tipo;
  }

  cerrarModal(): void {
    this.modalActivo = null;
  }
}