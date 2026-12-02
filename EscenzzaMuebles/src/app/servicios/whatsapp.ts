
export class Whatsapp {

  private static telefono = '523316229602';

  static enlace(mensaje: string): string {
    return `https://wa.me/${this.telefono}?text=${encodeURIComponent(mensaje)}`;
  }

  static informacionGeneral(): string {
    return this.enlace(
      'Hola, buen día. Me gustaría recibir información sobre los muebles y servicios de Escenzza Muebles.'
    );
  }

  static cotizarProducto(nombre: string): string {
    return this.enlace(
      `Hola, buen día. Estoy viendo el catálogo de Escenzza Muebles y me interesa: ${nombre}. ¿Podría proporcionarme información sobre su precio, medidas, materiales y disponibilidad?`
    );
  }
}
