import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartStore } from '@core/services/cart/cart-store';
import { OrdersApi } from '@core/services/orders/orders-api';
import { CartSummary } from '@shared/components/cart-summary/cart-summary';

@Component({
  imports: [CartSummary, ReactiveFormsModule, RouterLink],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly ordersApi = inject(OrdersApi);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartStore);

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required],
    notes: ['', Validators.maxLength(140)],
  });

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal('');

  protected placeOrder() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set('');

    const items = this.cart.items().map((line) => ({
      productId: line.product.id,
      quantity: line.quantity,
    }));

    this.ordersApi.create({ customer: this.form.getRawValue(), items }).subscribe({
      next: (order) => {
        this.router.navigate(['/orders', order.id]).then(() => this.cart.clear());
      },
      error: (error: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set(error.error?.message ?? 'The order could not be placed.');
      },
    });
  }
}
