import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common'; 
import { EncabezadoComponent } from './component/encabezado/encabezado'; 
import { PiePaginaComponent } from './component/pie-pagina/pie-pagina';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, EncabezadoComponent, CommonModule, PiePaginaComponent], 
  templateUrl: './app.html'
})
export class App { 
  mostrarEncabezado = false;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const urlActual = event.urlAfterRedirects;
        this.mostrarEncabezado = !(urlActual === '/login' || urlActual === '/');
      }
    });
  }
}