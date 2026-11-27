import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (operation — guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'pedidos', loadComponent: () => import('./pages/app/orders-queue.component').then((m) => m.OrdersQueuePageComponent) },
      { path: 'cardapio', loadComponent: () => import('./pages/app/menu-admin.component').then((m) => m.MenuAdminPageComponent) },
      { path: 'localizacao', loadComponent: () => import('./pages/app/location-admin.component').then((m) => m.LocationAdminPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer + cart drawer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'cardapio', loadComponent: () => import('./pages/public/menu.component').then((m) => m.MenuPageComponent) },
      { path: 'item/:slug', loadComponent: () => import('./pages/public/item.component').then((m) => m.ItemPageComponent) },
      { path: 'carrinho', loadComponent: () => import('./pages/public/cart.component').then((m) => m.CartPageComponent) },
      { path: 'pedido/:code', loadComponent: () => import('./pages/public/track-order.component').then((m) => m.TrackOrderPageComponent) },
      { path: 'onde-estamos', loadComponent: () => import('./pages/public/location.component').then((m) => m.LocationPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
