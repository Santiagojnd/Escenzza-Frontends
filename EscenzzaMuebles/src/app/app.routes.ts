
import { Routes } from '@angular/router';

import { Inicio } from './inicio/inicio';
import { Catalogo } from './catalogo/catalogo';
import { DetalleProducto } from './detalle-producto/detalle-producto';
import { Proyectos } from './proyectos/proyectos';
import { Servicios } from './servicios/servicios';
import { Contacto } from './contacto/contacto';
import { Cotizaciones } from './cotizaciones/cotizaciones';
import { Carrito } from './carrito/carrito';
import { Login } from './login/login';
import { Registro } from './registro/registro';
import { VistaRA } from './vista-ra/vista-ra';
import { RealidadVirtual } from './realidad-virtual/realidad-virtual';
import { Usuario } from './usuario/usuario';


export const routes: Routes = [


{
  path: 'realidad-virtual',
  component: RealidadVirtual,
  title: 'Realidad Virtual | Escenzza Muebles'
},

{
  path: 'usuario',
  component: Usuario,
  title: 'Mi perfil | Escenzza Muebles'
},


  {
  path: 'servicios',
  component: Servicios,
  title: 'Servicios | Escenzza Muebles'
},

{
  path: 'Vista de realidad virtual',
  component: VistaRA,
  title: 'Vista de realidad virtual | Escenzza Muebles'
},

{
  path: 'registro',
  component: Registro,
  title: 'Registro | Escenzza Muebles'
},

 {
  path: 'login',
  component: Login,
  title: 'Login | Escenzza Muebles'
},

{
  path: 'carrito',
  component: Carrito,
  title: 'Mi carrito | Escenzza Muebles'
},
{
  path: 'cotizaciones',
  component: Cotizaciones,
  title: 'Cotizaciones | Escenzza Muebles'
},
{
  path: 'contacto',
  component: Contacto,
  title: 'Contacto | Escenzza Muebles'
},
  {
    path: '',
    component: Inicio,
    title: 'Inicio | Escenzza Muebles'
  },
  {
    path: 'catalogo',
    component: Catalogo,
    title: 'Catálogo | Escenzza Muebles'
  },
  {
    path: 'producto/:id',
    component: DetalleProducto,
    title: 'Detalle del producto | Escenzza Muebles'
  },
  {
  path: 'proyectos',
  component: Proyectos
},
  {
    path: '**',
    redirectTo: ''
  }
];
