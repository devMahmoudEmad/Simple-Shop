import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  throwError,
  from,
  switchMap,
  tap,
  catchError,
  map,
  of,
} from 'rxjs';
import { Product, ProductsResponse } from '../models/product.interface';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  private cartSubject = new BehaviorSubject<Product[]>([]);
  public cart$ = this.cartSubject.asObservable();

  private productsUrl = 'assets/products.json';
  private isDataLoaded = false;

  constructor(private http: HttpClient) {
    this.loadInitialProducts();
  }

  private loadInitialProducts(): void {
    // First try to load from localStorage
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
      try {
        const products = JSON.parse(savedProducts);
        console.log('Products loaded from localStorage:', products.length);
        this.productsSubject.next(products);
        this.isDataLoaded = true;
        return;
      } catch (error) {
        console.error('Error parsing saved products:', error);
      }
    }

    // If no saved products, load from JSON file
    this.loadProducts();
  }

  private loadProducts(): void {
    if (this.isDataLoaded) return;

    this.http.get<ProductsResponse>(this.productsUrl).subscribe({
      next: (response) => {
        console.log('Products loaded from JSON:', response.products.length);
        this.productsSubject.next(response.products);
        this.isDataLoaded = true;
      },
      error: (error) => {
        console.error('Error loading products:', error);
      },
    });
  }

  private saveProducts(products: Product[]): Observable<void> {
    // Since we can't save to JSON file in browser, we'll use in-memory storage
    // In a real app, this would make HTTP requests to a backend API
    return new Observable((observer) => {
      try {
        // Save to localStorage for persistence across sessions
        localStorage.setItem('products', JSON.stringify(products));
        this.productsSubject.next(products);
        observer.next();
        observer.complete();
      } catch (error) {
        console.error('Error saving products:', error);
        observer.error(error);
      }
    });
  }

  getProducts(): Observable<Product[]> {
    return this.products$;
  }

  getProduct(id: number): Observable<Product | undefined> {
    return this.products$.pipe(
      map((products) => products.find((p) => p.id === id))
    );
  }

  addProduct(product: Omit<Product, 'id'>): Observable<Product> {
    return this.products$.pipe(
      switchMap((currentProducts) => {
        console.log('Adding product:', product);
        console.log('Current products count:', currentProducts.length);

        const newId = Math.max(...currentProducts.map((p) => p.id), 0) + 1;
        const newProduct: Product = {
          ...product,
          id: newId,
          meta: {
            ...product.meta,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        };

        console.log('New product with ID:', newProduct.id);
        const updatedProducts = [...currentProducts, newProduct];

        return this.saveProducts(updatedProducts).pipe(
          map(() => newProduct),
          tap(() => console.log('Product added successfully to storage')),
          catchError((error) => {
            console.error('Error adding product:', error);
            return throwError(() => error);
          })
        );
      })
    );
  }

  updateProduct(
    id: number,
    updatedProduct: Partial<Product>
  ): Observable<Product> {
    return this.products$.pipe(
      switchMap((currentProducts) => {
        const index = currentProducts.findIndex((p) => p.id === id);
        if (index === -1) {
          return throwError(() => new Error('Product not found'));
        }

        const updatedProducts = [...currentProducts];
        updatedProducts[index] = {
          ...currentProducts[index],
          ...updatedProduct,
          meta: {
            ...currentProducts[index].meta,
            updatedAt: new Date().toISOString(),
          },
        };

        return this.saveProducts(updatedProducts).pipe(
          map(() => updatedProducts[index]),
          catchError((error) => {
            console.error('Error updating product:', error);
            return throwError(() => error);
          })
        );
      })
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.products$.pipe(
      switchMap((currentProducts) => {
        console.log('Attempting to delete product with ID:', id);
        console.log(
          'Current products:',
          currentProducts.map((p) => p.id)
        );

        const productExists = currentProducts.some((p) => p.id === id);
        if (!productExists) {
          console.error('Product not found with ID:', id);
          return throwError(() => new Error('Product not found'));
        }

        const filteredProducts = currentProducts.filter((p) => p.id !== id);
        console.log('Filtered products count:', filteredProducts.length);

        return this.saveProducts(filteredProducts).pipe(
          tap(() => console.log('Product deleted successfully')),
          catchError((error) => {
            console.error('Error deleting product:', error);
            return throwError(() => error);
          })
        );
      })
    );
  }

  addToCart(product: Product): void {
    const currentCart = this.cartSubject.value;
    const existingItem = currentCart.find((item) => item.id === product.id);

    if (existingItem) {
      // If product already in cart, you might want to increase quantity
      // For now, we'll just not add duplicates
      return;
    }

    this.cartSubject.next([...currentCart, product]);
  }

  removeFromCart(productId: number): void {
    const currentCart = this.cartSubject.value;
    const filteredCart = currentCart.filter((item) => item.id !== productId);
    this.cartSubject.next(filteredCart);
  }

  getCart(): Observable<Product[]> {
    return this.cart$;
  }

  clearCart(): void {
    this.cartSubject.next([]);
  }
}
