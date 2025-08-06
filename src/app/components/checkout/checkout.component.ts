import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { Cart, Address } from '../../models/cart.interface';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="checkout-page">
      <h2>Checkout</h2>

      <ng-container *ngIf="cart$ | async as cart">
        <div class="checkout-container">
          <div class="checkout-form">
            <h3>Shipping Address</h3>
            <form #addressForm="ngForm" (ngSubmit)="placeOrder(cart)">
              <div class="form-group">
                <label for="street">Street Address*</label>
                <input
                  type="text"
                  id="street"
                  name="street"
                  [(ngModel)]="shippingAddress.street"
                  required
                />
              </div>

              <div class="form-group">
                <label for="city">City*</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  [(ngModel)]="shippingAddress.city"
                  required
                />
              </div>

              <div class="form-group">
                <label for="state">State*</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  [(ngModel)]="shippingAddress.state"
                  required
                />
              </div>

              <div class="form-group">
                <label for="zipCode">ZIP Code*</label>
                <input
                  type="text"
                  id="zipCode"
                  name="zipCode"
                  [(ngModel)]="shippingAddress.zipCode"
                  required
                />
              </div>

              <div class="form-group">
                <label for="country">Country*</label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  [(ngModel)]="shippingAddress.country"
                  required
                />
              </div>

              <div class="form-group">
                <label for="phone">Phone Number*</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  [(ngModel)]="shippingAddress.phone"
                  required
                />
              </div>

              <h3>Payment Method</h3>
              <div class="form-group">
                <select [(ngModel)]="paymentMethod" name="paymentMethod" required>
                  <option value="">Select Payment Method</option>
                  <option value="CASH">Cash on Delivery</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                </select>
              </div>

              <div class="order-summary">
                <h3>Order Summary</h3>
                <div class="summary-item">
                  <span>Items ({{ cart.items.length }})</span>
                  <span>{{ cart.totalAmount | currency:'EGP':'symbol':'1.2-2' }}</span>
                </div>
                <div class="summary-item">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div class="summary-total">
                  <span>Total</span>
                  <span>{{ cart.totalAmount | currency:'EGP':'symbol':'1.2-2' }}</span>
                </div>
              </div>

              <button
                type="submit"
                class="place-order-btn"
                [disabled]="!addressForm.form.valid || !paymentMethod"
              >
                Place Order
              </button>
            </form>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .checkout-page {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }

    h2 {
      margin-bottom: 2rem;
      color: #333;
    }

    .checkout-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      padding: 2rem;
    }

    h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
      border-bottom: 1px solid #eee;
      padding-bottom: 0.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      color: #666;
    }

    input, select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
    }

    .order-summary {
      margin: 2rem 0;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 4px;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1rem;
      color: #666;
    }

    .summary-total {
      display: flex;
      justify-content: space-between;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 2px solid #eee;
      font-weight: 600;
      font-size: 1.1rem;
      color: #333;
    }

    .place-order-btn {
      width: 100%;
      padding: 1rem;
      background: #28a745;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .place-order-btn:hover:not(:disabled) {
      background: #218838;
    }

    .place-order-btn:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
  `]
})
export class CheckoutComponent {
  cart$;
  shippingAddress: Address = {
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    phone: ''
  };
  paymentMethod = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {
    this.cart$ = this.cartService.getCart();
  }

  placeOrder(cart: Cart): void {
    if (!this.shippingAddress || !this.paymentMethod) {
      return;
    }

    this.orderService.createOrder(cart, this.shippingAddress, this.paymentMethod)
      .subscribe({
        next: () => {
          alert('Order placed successfully!');
          this.router.navigate(['/orders']);
        },
        error: (error) => {
          alert('Error placing order: ' + error.message);
        }
      });
  }
}
