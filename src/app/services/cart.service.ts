import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { Cart, CartItem } from '../models/cart.interface';
import { Product } from '../models/product.interface';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();
  private readonly CART_STORAGE_KEY = 'cart';

  constructor(private authService: AuthService) {
    this.loadCart();
  }

  private loadCart(): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;

    const storedCart = localStorage.getItem(`${this.CART_STORAGE_KEY}_${userId}`);
    if (storedCart) {
      this.cartSubject.next(JSON.parse(storedCart));
    } else {
      // Initialize empty cart
      const newCart: Cart = {
        id: Date.now(),
        userId,
        items: [],
        totalAmount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.cartSubject.next(newCart);
      this.saveCart(newCart);
    }
  }

  private saveCart(cart: Cart): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;
    
    localStorage.setItem(`${this.CART_STORAGE_KEY}_${userId}`, JSON.stringify(cart));
    this.cartSubject.next(cart);
  }

  getCart(): Observable<Cart | null> {
    return this.cart$;
  }

  addToCart(product: Product, quantity: number = 1): Observable<Cart> {
    if (!this.authService.currentUserValue) {
      return throwError(() => new Error('Please login to add items to cart'));
    }

    const cart = this.cartSubject.value;
    if (!cart) {
      return throwError(() => new Error('Cart not initialized'));
    }

    const existingItem = cart.items.find(item => item.product.id === product.id);
    let updatedItems: CartItem[];

    if (existingItem) {
      updatedItems = cart.items.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + quantity, price: product.price * (item.quantity + quantity) }
          : item
      );
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        product,
        quantity,
        price: product.price * quantity
      };
      updatedItems = [...cart.items, newItem];
    }

    const updatedCart: Cart = {
      ...cart,
      items: updatedItems,
      totalAmount: this.calculateTotal(updatedItems),
      updatedAt: new Date().toISOString()
    };

    this.saveCart(updatedCart);
    return this.cart$.pipe(
      filter((cart): cart is Cart => cart !== null)
    );
  }

  removeFromCart(productId: number): Observable<Cart> {
    const cart = this.cartSubject.value;
    if (!cart) {
      return throwError(() => new Error('Cart not initialized'));
    }

    const updatedItems = cart.items.filter(item => item.product.id !== productId);
    const updatedCart: Cart = {
      ...cart,
      items: updatedItems,
      totalAmount: this.calculateTotal(updatedItems),
      updatedAt: new Date().toISOString()
    };

    this.saveCart(updatedCart);
    return this.cart$.pipe(
      filter((cart): cart is Cart => cart !== null)
    );
  }

  updateQuantity(productId: number, quantity: number): Observable<Cart> {
    const cart = this.cartSubject.value;
    if (!cart) {
      return throwError(() => new Error('Cart not initialized'));
    }

    const updatedItems = cart.items.map(item =>
      item.product.id === productId
        ? { ...item, quantity, price: item.product.price * quantity }
        : item
    );

    const updatedCart: Cart = {
      ...cart,
      items: updatedItems,
      totalAmount: this.calculateTotal(updatedItems),
      updatedAt: new Date().toISOString()
    };

    this.saveCart(updatedCart);
    return this.cart$.pipe(
      filter((cart): cart is Cart => cart !== null)
    );
  }

  clearCart(): Observable<Cart> {
    const cart = this.cartSubject.value;
    if (!cart) {
      return throwError(() => new Error('Cart not initialized'));
    }

    const clearedCart: Cart = {
      ...cart,
      items: [],
      totalAmount: 0,
      updatedAt: new Date().toISOString()
    };

    this.saveCart(clearedCart);
    return this.cart$.pipe(
      filter((cart): cart is Cart => cart !== null)
    );
  }

  private calculateTotal(items: CartItem[]): number {
    return items.reduce((total, item) => total + item.price, 0);
  }
}
