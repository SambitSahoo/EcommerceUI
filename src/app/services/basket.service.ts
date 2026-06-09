import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Product } from './catalog.service';

export interface BasketItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface ShoppingCart {
  userName: string;
  items: BasketItem[];
  totalPrice: number;
}

export interface CreateBasketRequest {
  userName: string;
  items: BasketItem[];
  totalPrice: number;
}

@Injectable({
  providedIn: 'root'
})
export class BasketService {
  //private apiUrl = `${environment.apiUrl}/api/v1/basket`;
  private apiUrl = '/api/v1/basket';  // ✅ relative path
  private basketSubject = new BehaviorSubject<ShoppingCart | null>(null);
  public basket$ = this.basketSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Retrieves the shopping basket for a user
   * @param userName The username to retrieve basket for
   * @returns Observable of the shopping cart
   */
  getBasket(userName: string): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(`${this.apiUrl}/GetBasket/${userName}`).pipe(
      tap(basket => this.basketSubject.next(basket))
    );
  }

  /**
   * Creates or updates the shopping basket for a user
   * @param basket The basket data to create/update
   * @returns Observable of the updated shopping cart
   */
  updateBasket(basket: CreateBasketRequest): Observable<ShoppingCart> {
    return this.http.post<ShoppingCart>(`${this.apiUrl}/CreateBasket`, basket).pipe(
      tap(updatedBasket => this.basketSubject.next(updatedBasket))
    );
  }

  /**
   * Deletes the shopping basket for a user
   * @param userName The username whose basket should be deleted
   * @returns Observable of the response
   */
  deleteBasket(userName: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/DeleteBasket/${userName}`).pipe(
      tap(() => this.basketSubject.next(null))
    );
  }

  /**
   * Processes checkout for the basket
   * @param basketCheckout The checkout data
   * @returns Observable of the checkout response
   */
  checkout(basketCheckout: BasketCheckout): Observable<any> {
    return this.http.post(`${this.apiUrl}/Checkout`, basketCheckout);
  }

  /**
   * Adds an item to the local basket and syncs with API
   * @param product The product to add
   * @param userName The username for the basket
   * @param quantity The quantity to add
   */
  addItem(product: Product, userName: string, quantity: number = 1): Observable<ShoppingCart> {
    const currentBasket = this.basketSubject.value;

    if (!currentBasket) {
      // Create new basket with the item
      const newBasket: CreateBasketRequest = {
        userName: userName.toLowerCase().trim(),
        items: [{
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: quantity,
          imageUrl: product.imageUrl
        }],
        totalPrice: product.price * quantity
      };
      return this.updateBasket(newBasket);
    }

    // Add or update item in existing basket
    const existingItem = currentBasket.items.find(item => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      currentBasket.items.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: quantity,
        imageUrl: product.imageUrl
      });
    }

    // Recalculate total price
    currentBasket.totalPrice = currentBasket.items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );

    return this.updateBasket({
      userName: currentBasket.userName,
      items: currentBasket.items,
      totalPrice: currentBasket.totalPrice
    });
  }

  /**
   * Removes an item from the basket
   * @param productId The product ID to remove
   */
  removeItem(productId: string): Observable<ShoppingCart> {
    const currentBasket = this.basketSubject.value;

    if (!currentBasket) {
      throw new Error('Basket is empty');
    }

    currentBasket.items = currentBasket.items.filter(item => item.productId !== productId);
    currentBasket.totalPrice = currentBasket.items.reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );

    return this.updateBasket({
      userName: currentBasket.userName,
      items: currentBasket.items,
      totalPrice: currentBasket.totalPrice
    });
  }

  /**
   * Updates the quantity of an item in the basket
   * @param productId The product ID
   * @param quantity The new quantity
   */
  updateQuantity(productId: string, quantity: number): Observable<ShoppingCart> {
    const currentBasket = this.basketSubject.value;

    if (!currentBasket) {
      throw new Error('Basket is empty');
    }

    const item = currentBasket.items.find(i => i.productId === productId);

    if (!item) {
      throw new Error(`Product ${productId} not found in basket`);
    }

    if (quantity <= 0) {
      return this.removeItem(productId);
    }

    item.quantity = quantity;
    currentBasket.totalPrice = currentBasket.items.reduce(
      (sum, i) => sum + (i.price * i.quantity), 0
    );

    return this.updateBasket({
      userName: currentBasket.userName,
      items: currentBasket.items,
      totalPrice: currentBasket.totalPrice
    });
  }

  /**
   * Clears the entire basket
   */
  clearBasket(): Observable<any> {
    const currentBasket = this.basketSubject.value;
    if (!currentBasket) {
      throw new Error('Basket is empty');
    }
    return this.deleteBasket(currentBasket.userName);
  }

  /**
   * Gets the total number of items in the basket
   */
  getTotalItems(): number {
    return this.basketSubject.value?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
  }

  /**
   * Gets the total price of the basket
   */
  getTotalPrice(): number {
    return this.basketSubject.value?.totalPrice || 0;
  }

  /**
   * Gets the current basket value
   */
  getCurrentBasket(): ShoppingCart | null {
    return this.basketSubject.value;
  }
}

export interface BasketCheckout {
  userName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  state: string;
  zipCode: string;
  cardName: string;
  cardNumber: string;
  expiration: string;
  cvv: string;
  paymentMethod: number;
}
