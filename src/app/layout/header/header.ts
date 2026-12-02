import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '@core/services/auth/auth-store';
import { CartStore } from '@core/services/cart/cart-store';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartStore);

  protected logOut() {
    this.auth.logout();
    this.router.navigateByUrl('/products');
  }
}
