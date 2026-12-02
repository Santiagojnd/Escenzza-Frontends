import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { LoginComponent } from './component/login/login';
import { InicioComponent } from './component/inicio/inicio';
import { PedidosComponent } from './component/pedidos/pedidos';
import { ClientesComponent } from './component/clientes/clientes';
import { CatalogoComponent } from './component/catalogo/catalogo';

const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('escenzza_token');
  if (token) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'inicio', component: InicioComponent, canActivate: [authGuard] },
  { path: 'pedidos', component: PedidosComponent, canActivate: [authGuard] },
  { path: 'clientes', component: ClientesComponent, canActivate: [authGuard] },
  { path: 'catalogo', component: CatalogoComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];