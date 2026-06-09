import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface OrderResponse {
  id: number;
  userName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  state: string;
  zipCode: string;
  totalPrice: number;
  orderItems: OrderItem[];
  createdDate?: Date;
  status?: string;
}

export interface CheckoutOrderDto {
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
  orderItems: OrderItem[];
  totalPrice: number;
}

export interface UpdateOrderDto {
  id: number;
  userName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  state: string;
  zipCode: string;
  orderItems: OrderItem[];
  totalPrice: number;
  status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = '/api/v1/order';  // ✅ relative path

  constructor(private http: HttpClient) {}

  /**
   * Retrieves all orders for a specific user
   * @param userName The username to retrieve orders for
   * @returns Observable of orders list
   */
  getOrders(userName: string): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.apiUrl}/${userName}`);
  }

  /**
   * Places a new order (checkout)
   * @param orderDto The order data to create
   * @returns Observable of the order ID
   */
  placeOrder(orderDto: CheckoutOrderDto): Observable<number> {
    return this.http.post<number>(this.apiUrl, orderDto);
  }

  /**
   * Updates an existing order
   * @param updateOrderDto The updated order data
   * @returns Observable of the update response
   */
  updateOrder(updateOrderDto: UpdateOrderDto): Observable<any> {
    return this.http.put(`${this.apiUrl}`, updateOrderDto);
  }

  /**
   * Deletes an order by ID
   * @param id The order ID to delete
   * @returns Observable of the delete response
   */
  deleteOrder(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Retrieves a single order by ID
   * Note: This is a convenience method that filters from user's orders
   * @param userName The username (required to fetch orders)
   * @param orderId The order ID to find
   * @returns Observable of the order
   */
  getOrderById(userName: string, orderId: number): Observable<OrderResponse | undefined> {
    // This fetches all orders for the user and filters by ID
    // Ideally, the API would have a dedicated endpoint for this
    return new Observable(observer => {
      this.getOrders(userName).subscribe({
        next: (orders) => {
          const order = orders.find(o => o.id === orderId);
          observer.next(order);
          observer.complete();
        },
        error: (err) => observer.error(err)
      });
    });
  }

  /**
   * Gets all orders for the authenticated user
   * Note: Requires the userName to be available (from auth service or local storage)
   * @param userName The username to retrieve orders for
   * @returns Observable of paginated orders
   */
  getUserOrders(userName: string, pageIndex: number = 0, pageSize: number = 10): Observable<OrderResponse[]> {
    return this.getOrders(userName);
  }
}
