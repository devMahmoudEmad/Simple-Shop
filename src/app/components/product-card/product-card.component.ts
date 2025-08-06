import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Product } from '../../models/product.interface';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css'],
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Input() isAdmin: boolean = false;
  @Output() addToCart = new EventEmitter<Product>();
  @Output() editProduct = new EventEmitter<Product>();
  @Output() deleteProduct = new EventEmitter<number>();

  onAddToCart(): void {
    if (this.product.stock > 0) {
      this.addToCart.emit(this.product);
    }
  }

  onEdit(): void {
    this.editProduct.emit(this.product);
  }

  onDelete(): void {
    this.deleteProduct.emit(this.product.id);
  }

  getStarsArray(): boolean[] {
    const rating = Math.round(this.product.rating);
    return Array(5)
      .fill(false)
      .map((_, index) => index < rating);
  }

  isInStock(): boolean {
    return this.product.stock > 0;
  }

  getStockClass(): string {
    return this.isInStock() ? 'in-stock' : 'out-of-stock';
  }

  getStockText(): string {
    return this.isInStock() ? 'In Stock' : 'Out of Stock';
  }
}
