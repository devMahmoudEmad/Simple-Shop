import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { Order, Cart, OrderStatus } from '../models/cart.interface';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();
  private readonly ORDERS_STORAGE_KEY = 'orders';

  constructor(
    private authService: AuthService,
    private cartService: CartService
  ) {
    this.loadOrders();
  }

  private loadOrders(): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;

    const storedOrders = localStorage.getItem(`${this.ORDERS_STORAGE_KEY}_${userId}`);
    if (storedOrders) {
      this.ordersSubject.next(JSON.parse(storedOrders));
    }
  }

  private saveOrders(orders: Order[]): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;
    
    localStorage.setItem(`${this.ORDERS_STORAGE_KEY}_${userId}`, JSON.stringify(orders));
    this.ordersSubject.next(orders);
  }

  getOrders(): Observable<Order[]> {
    if (!this.authService.currentUserValue) {
      return throwError(() => new Error('Please login to view orders'));
    }
    return this.orders$;
  }

  createOrder(cart: Cart, shippingAddress: any, paymentMethod: string): Observable<Order> {
    if (!this.authService.currentUserValue) {
      return throwError(() => new Error('Please login to place order'));
    }

    const newOrder: Order = {
      id: Date.now(),
      userId: cart.userId,
      items: [...cart.items],
      totalAmount: cart.totalAmount,
      status: OrderStatus.PENDING,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const currentOrders = this.ordersSubject.value;
    this.saveOrders([...currentOrders, newOrder]);

    // Clear the cart after successful order creation
    this.cartService.clearCart().subscribe();

    return new Observable<Order>(observer => {
      observer.next(newOrder);
      observer.complete();
    });
  }

  updateOrderStatus(orderId: number, status: OrderStatus): Observable<Order> {
    const orders = this.ordersSubject.value;
    const orderIndex = orders.findIndex(order => order.id === orderId);

    if (orderIndex === -1) {
      return throwError(() => new Error('Order not found'));
    }

    const updatedOrder = {
      ...orders[orderIndex],
      status,
      updatedAt: new Date().toISOString()
    };

    const updatedOrders = [...orders];
    updatedOrders[orderIndex] = updatedOrder;
    this.saveOrders(updatedOrders);

    return new Observable<Order>(observer => {
      observer.next(updatedOrder);
      observer.complete();
    });
  }
}
