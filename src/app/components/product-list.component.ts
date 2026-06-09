import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject,Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CatalogService, Product } from '../services/catalog.service';
import { BasketService, ShoppingCart } from '../services/basket.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  basket$!: Observable<ShoppingCart | null>;
  loading = false;
  error: string | null = null;
  private destroy$ = new Subject<void>();
  userName = 'guest';

  constructor(
    private catalogService: CatalogService,
    private basketService: BasketService
  ) {}

  ngOnInit(): void {
    this.basket$ = this.basketService.basket$; // ✅ moved here
    this.loadProducts();
    this.loadBasket();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    this.catalogService.getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.products = response.data; // ✅ fixed
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load products. Please try again later.';
          console.error('Error loading products:', err);
          this.loading = false;
        }
      });
  }

  private loadBasket(): void {
    this.basketService.getBasket(this.userName)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (basket) => console.log('Basket loaded:', basket),
        error: () => console.log('No existing basket found, will create on first item added')
      });
  }

  addToBasket(product: Product, quantity: number = 1): void {
    this.basketService.addItem(product, this.userName, quantity)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (basket) => console.log('Item added to basket:', basket),
        error: (err) => {
          console.error('Error adding item to basket:', err);
          this.error = 'Failed to add item to basket';
        }
      });
  }
}
