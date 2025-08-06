import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductCardComponent } from '../product-card/product-card.component';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models/product.interface';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ProductCardComponent,
    // CurrencyPipe,
    TitleCasePipe,
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css'],
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  cartItems: Product[] = [];
  showAddForm = false;
  showEditForm = false;
  searchTerm = '';
  selectedCategory = '';
  categories: string[] = [];
  isAdmin = false;

  newProduct: Partial<Product> = this.getEmptyProduct();
  editingProduct: Product | null = null;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    this.isAdmin = this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.productService.getProducts().subscribe((products) => {
      console.log('Products received in component:', products.length);
      this.products = products;
      this.filteredProducts = products;
      this.categories = [...new Set(products.map((p) => p.category))];
    });

    this.cartService.getCart().subscribe((cart) => {
      if (cart) {
        this.cartItems = cart.items.map((item) => item.product);
      } else {
        this.cartItems = [];
      }
    });
  }

  private getEmptyProduct(): Partial<Product> {
    return {
      title: '',
      description: '',
      category: '',
      price: 0,
      discountPercentage: 0,
      rating: 0,
      stock: 0,
      tags: [],
      brand: '',
      sku: this.generateSKU(),
      weight: 0,
      dimensions: { width: 0, height: 0, depth: 0 },
      warrantyInformation: '1 year warranty',
      shippingInformation: 'Ships in 2-3 business days',
      availabilityStatus: 'In Stock',
      reviews: [],
      returnPolicy: '30 days return policy',
      minimumOrderQuantity: 1,
      meta: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        barcode: this.generateBarcode(),
        qrCode: 'https://assets.dummyjson.com/public/qr-code.png',
      },
      images: [],
      thumbnail: '',
    };
  }

  private generateSKU(): string {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let sku = '';

    // Generate 3 random letters
    for (let i = 0; i < 3; i++) {
      sku += letters.charAt(Math.floor(Math.random() * letters.length));
    }

    // Generate 5 random numbers
    for (let i = 0; i < 5; i++) {
      sku += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }

    return sku;
  }

  private generateBarcode(): string {
    return Math.floor(Math.random() * 9000000000000) + 1000000000000 + '';
  }

  onSearch(): void {
    this.filterProducts();
  }

  onCategoryChange(): void {
    this.filterProducts();
  }

  private filterProducts(): void {
    let filtered = this.products;

    if (this.searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          product.description
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase()) ||
          product.brand.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(
        (product) => product.category === this.selectedCategory
      );
    }

    this.filteredProducts = filtered;
  }

  onAddToCart(product: Product): void {
    this.cartService.addToCart(product).subscribe({
      error: (err) => {
        if (err.message === 'Please login to add items to cart') {
          this.router.navigate(['/login']);
        }
      },
    });
  }

  onEditProduct(product: Product): void {
    if (!this.isAdmin) {
      alert('Only administrators can edit products');
      return;
    }
    this.editingProduct = { ...product };
    this.showEditForm = true;
    this.showAddForm = false;
  }

  onDeleteProduct(productId: number): void {
    if (!this.isAdmin) {
      alert('Only administrators can delete products');
      return;
    }

    console.log('Delete product called with ID:', productId);

    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(productId).subscribe({
        next: () => {
          console.log('Product deleted successfully');
          // Products will be updated automatically via the BehaviorSubject
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          alert('Error deleting product: ' + error.message);
        },
      });
    }
  }

  showAddProductForm(): void {
    if (!this.isAdmin) {
      alert('Only administrators can add products');
      return;
    }
    this.newProduct = this.getEmptyProduct();
    this.showAddForm = true;
    this.showEditForm = false;
  }

  hideAddForm(): void {
    this.showAddForm = false;
    this.newProduct = this.getEmptyProduct();
  }

  hideEditForm(): void {
    this.showEditForm = false;
    this.editingProduct = null;
  }

  addProduct(): void {
    console.log('Add product called');
    console.log('Product to add:', this.newProduct);

    if (this.isValidProduct(this.newProduct)) {
      console.log('Product validation passed');
      this.productService
        .addProduct(this.newProduct as Omit<Product, 'id'>)
        .subscribe({
          next: (newProduct) => {
            console.log('Product added successfully:', newProduct);
            this.hideAddForm();
            // Products will be updated automatically via the BehaviorSubject
          },
          error: (error) => {
            console.error('Error adding product:', error);
            alert('Error adding product: ' + error.message);
          },
        });
    } else {
      console.log('Product validation failed');
      alert('Please fill in all required fields');
    }
  }

  updateProduct(): void {
    console.log('Update product called');
    console.log('Product to update:', this.editingProduct);

    if (this.editingProduct && this.isValidProduct(this.editingProduct)) {
      console.log('Product validation passed for update');
      this.productService
        .updateProduct(this.editingProduct.id, this.editingProduct)
        .subscribe({
          next: (updatedProduct) => {
            console.log('Product updated successfully:', updatedProduct);
            this.hideEditForm();
            // Products will be updated automatically via the BehaviorSubject
          },
          error: (error) => {
            console.error('Error updating product:', error);
            alert('Error updating product: ' + error.message);
          },
        });
    } else {
      console.log('Product validation failed for update');
      alert('Please fill in all required fields');
    }
  }

  private isValidProduct(product: Partial<Product>): boolean {
    console.log('Validating product:', product);

    const validations = {
      title: product.title?.trim(),
      description: product.description?.trim(),
      category: product.category?.trim(),
      price: product.price !== undefined && product.price > 0,
      brand: product.brand?.trim(),
      thumbnail: product.thumbnail?.trim(),
      stock: product.stock !== undefined && product.stock >= 0,
    };

    console.log('Validation results:', validations);

    const isValid = Object.values(validations).every(Boolean);

    if (!isValid) {
      console.log('Product validation failed:', validations);
    }

    return isValid;
  }

  removeFromCart(productId: number): void {
    this.cartService.removeFromCart(productId).subscribe();
  }

  clearCart(): void {
    this.cartService.clearCart().subscribe();
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + item.price, 0);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
