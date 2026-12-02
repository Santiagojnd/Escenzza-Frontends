
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Encabezado } from './plantilla/encabezado/encabezado';
import { Menu } from './plantilla/menu/menu';
import { PiePagina } from './plantilla/pie-pagina/pie-pagina';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Encabezado,
    Menu,
    PiePagina
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
