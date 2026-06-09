import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { BasketService, ShoppingCart, BasketItem } from '../services/basket.service';
import { OrderService, CheckoutOrderDto } from '../services/order.service';

@Component({
  selector: 'app-basket',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './basket.component.html',
  styleUrl: './basket.component.scss'
})
export class BasketComponent implements OnInit, OnDestroy {
  basket$!: Observable<ShoppingCart | null>;
  basket: ShoppingCart | null = null;
  loading = false;
  error: string | null = null;
  userName = 'guest';
  private destroy$ = new Subject<void>();

  constructor(
    private basketService: BasketService,
    private orderService: OrderService
  ) {
    this.basket$ = this.basketService.basket$;
  }

  ngOnInit(): void {
    this.loadBasket();
    // Subscribe to basket changes
    this.basket$
      .pipe(takeUntil(this.destroy$))
      .subscribe(basket => {
        this.basket = basket;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Loads the basket for the current user
   */
  private loadBasket(): void {
    this.loading = true;
    this.error = null;

    this.basketService.getBasket(this.userName)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (basket) => {
          console.log('Basket loaded:', basket);
          this.loading = false;
        },
        error: (err) => {
          console.log('No existing basket found');
          this.loading = false;
        }
      });
  }

  /**
   * Removes an item from the basket
   * @param productId The product ID to remove
   */
  removeItem(productId: string): void {
    if (!this.basket) return;

    this.basketService.removeItem(productId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (basket) => {
          console.log('Item removed from basket');
        },
        error: (err) => {
          console.error('Error removing item from basket:', err);
          this.error = 'Failed to remove item from basket';
        }
      });
  }

  /**
   * Updates the quantity of an item in the basket
   * @param productId The product ID
   * @param quantity The new quantity
   */
  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    this.basketService.updateQuantity(productId, quantity)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (basket) => {
          console.log('Quantity updated');
        },
        error: (err) => {
          console.error('Error updating quantity:', err);
          this.error = 'Failed to update quantity';
        }
      });
  }

  /**
   * Clears the entire basket
   */
  clearBasket(): void {
    if (!this.basket) return;

    if (confirm('Are you sure you want to clear your basket?')) {
      this.basketService.clearBasket()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            console.log('Basket cleared');
          },
          error: (err) => {
            console.error('Error clearing basket:', err);
            this.error = 'Failed to clear basket';
          }
        });
    }
  }

  /**
   * Proceeds to checkout
   */
  proceedToCheckout(): void {
    if (!this.basket || this.basket.items.length === 0) {
      this.error = 'Your basket is empty';
      return;
    }
    // Navigate to checkout or open checkout modal
    console.log('Proceeding to checkout with basket:', this.basket);
  }

  /**
   * Gets the total number of items in the basket
   */
  getTotalItems(): number {
    return this.basket?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
  }

  /**
   * Gets the total price of the basket
   */
  getTotalPrice(): number {
    return this.basket?.totalPrice || 0;
  }

  /**
   * Calculates the subtotal for a specific item
   */
  getItemSubtotal(item: BasketItem): number {
    return item.price * item.quantity;
  }

  /**
   * Checks if basket is empty
   */
  isBasketEmpty(): boolean {
    return !this.basket || this.basket.items.length === 0;
  }
}
