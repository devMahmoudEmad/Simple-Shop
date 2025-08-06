import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/cart.interface';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="orders-page">
      <h2>My Orders</h2>

      <div class="orders-container">
        <div class="order-empty" *ngIf="(orders$ | async)?.length === 0">
          You haven't placed any orders yet.
        </div>

        <div class="order-card" *ngFor="let order of orders$ | async">
          <div class="order-header">
            <div class="order-info">
              <span class="order-id">Order #{{ order.id }}</span>
              <span class="order-date">{{ order.createdAt | date:'medium' }}</span>
            </div>
            <div class="order-status" [ngClass]="order.status.toLowerCase()">
              {{ order.status }}
            </div>
          </div>

          <div class="order-items">
            <div class="item" *ngFor="let item of order.items">
              <img [src]="item.product.thumbnail" [alt]="item.product.title">
              <div class="item-details">
                <h4>{{ item.product.title }}</h4>
                <p class="item-meta">
                  Quantity: {{ item.quantity }} ×
                  {{ item.product.price | currency:'EGP':'symbol':'1.2-2' }}
                </p>
              </div>
              <div class="item-total">
                {{ item.price | currency:'EGP':'symbol':'1.2-2' }}
              </div>
            </div>
          </div>

          <div class="order-footer">
            <div class="shipping-address">
              <h4>Shipping Address</h4>
              <p>{{ order.shippingAddress.street }}</p>
              <p>{{ order.shippingAddress.city }}, {{ order.shippingAddress.state }}</p>
              <p>{{ order.shippingAddress.country }}, {{ order.shippingAddress.zipCode }}</p>
              <p>Phone: {{ order.shippingAddress.phone }}</p>
            </div>
            <div class="order-summary">
              <div class="summary-item">
                <span>Subtotal</span>
                <span>{{ order.totalAmount | currency:'EGP':'symbol':'1.2-2' }}</span>
              </div>
              <div class="summary-item">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div class="summary-total">
                <span>Total</span>
                <span>{{ order.totalAmount | currency:'EGP':'symbol':'1.2-2' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .orders-page {
      padding: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    h2 {
      margin-bottom: 2rem;
      color: #333;
    }

    .order-empty {
      text-align: center;
      padding: 2rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .order-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
      overflow: hidden;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      background: #f8f9fa;
      border-bottom: 1px solid #eee;
    }

    .order-info {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .order-id {
      font-weight: 600;
      color: #333;
    }

    .order-date {
      color: #666;
      font-size: 0.9rem;
    }

    .order-status {
      padding: 0.5rem 1rem;
      border-radius: 4px;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.8rem;
    }

    .pending {
      background: #fff3cd;
      color: #856404;
    }

    .processing {
      background: #cce5ff;
      color: #004085;
    }

    .shipped {
      background: #d4edda;
      color: #155724;
    }

    .delivered {
      background: #d1e7dd;
      color: #0f5132;
    }

    .cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .order-items {
      padding: 1.5rem;
    }

    .item {
      display: grid;
      grid-template-columns: 80px 1fr auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid #eee;
    }

    .item:last-child {
      border-bottom: none;
    }

    .item img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
    }

    .item-details h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
    }

    .item-meta {
      color: #666;
      margin: 0;
    }

    .item-total {
      font-weight: 600;
      color: #333;
    }

    .order-footer {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 2rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-top: 1px solid #eee;
    }

    .shipping-address h4 {
      margin: 0 0 1rem 0;
      color: #333;
    }

    .shipping-address p {
      margin: 0.5rem 0;
      color: #666;
    }

    .order-summary {
      padding: 1rem;
      background: white;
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
      color: #333;
    }
  `]
})
export class OrdersComponent implements OnInit {
  orders$;
  
  constructor(private orderService: OrderService) {
    this.orders$ = this.orderService.getOrders();
  }

  ngOnInit(): void {}
}
