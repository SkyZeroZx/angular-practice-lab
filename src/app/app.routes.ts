import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';
import { cartNotEmptyGuard } from '@core/guards/cart-not-empty-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    title: 'Products · Gear Shop',
    loadComponent: () => import('./pages/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'products/:id',
    title: 'Product · Gear Shop',
    loadComponent: () =>
      import('./pages/catalog/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'login',
    title: 'Log in · Gear Shop',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'checkout',
    title: 'Checkout · Gear Shop',
    canActivate: [authGuard, cartNotEmptyGuard],
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'orders/:id',
    title: 'Order placed · Gear Shop',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/orders/order-confirmation/order-confirmation').then(
        (m) => m.OrderConfirmation,
      ),
  },
  {
    path: '**',
    title: 'Not found · Gear Shop',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
