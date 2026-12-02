
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './menu.html',
  styleUrl: './menu.css'
})
export class Menu {

  private router = inject(Router);

  menuAbierto = false;
  departamentosAbiertos = false;

  categorias: string[] = [
    'Todos',
    'Oficina',
    'Hogar',
    'Almacenamiento',
    'Recepciones'
  ];

  // Abrir o cerrar menú móvil
  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  // Abrir departamentos
  toggleDepartamentos(): void {
    this.departamentosAbiertos =
      !this.departamentosAbiertos;
  }

  // Cerrar menús
  cerrarMenu(): void {
    this.menuAbierto = false;
    this.departamentosAbiertos = false;
  }

  // Ir al catálogo con una categoría seleccionada
  irACategoria(categoria: string): void {

    this.cerrarMenu();

    this.router.navigate(['/catalogo'], {
      queryParams:
        categoria === 'Todos'
          ? {}
          : { categoria: categoria }
    });

  }

}
