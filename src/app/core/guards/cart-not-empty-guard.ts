import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartStore } from '@core/services/cart/cart-store';

export const cartNotEmptyGuard: CanActivateFn = () => {
  const cart = inject(CartStore);
  const router = inject(Router);

  return cart.count() > 0 ? true : router.parseUrl('/products');
};
