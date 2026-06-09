import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Model representing a discount coupon
 */
export interface Coupon {
  id?: number;
  productName: string;
  description: string;
  amount: number;
  expiryDate: string | Date;
  isActive: boolean;
}

/**
 * Response model for delete operations
 */
export interface DeleteDiscountResponse {
  success: boolean;
}

/**
 * Request model for creating a discount
 */
export interface CreateDiscountRequest {
  productName: string;
  description: string;
  amount: number;
  expiryDate: string | Date;
  isActive: boolean;
}

/**
 * Request model for updating a discount
 */
export interface UpdateDiscountRequest extends CreateDiscountRequest {
  id: number;
}

/**
 * Service for managing product discounts and coupons
 * Communicates with gRPC Discount service through HTTP/2 gRPC-Web protocol
 */
@Injectable({
  providedIn: 'root'
})
export class DiscountService {
  // gRPC service endpoint (proxied through Angular dev server)
  private apiUrl = '/discount.DiscountProtoService';

  constructor(private http: HttpClient) {}

  /**
   * Retrieves a discount coupon by product name
   * @param productName The name of the product to get discount for
   * @returns Observable of the coupon details
   */
  getDiscount(productName: string): Observable<Coupon> {
    if (!productName || productName.trim() === '') {
      throw new Error('Product name is required');
    }

    const request = {
      productName: productName.trim()
    };

    return this.http.post<Coupon>(
      `${this.apiUrl}/GetDiscount`,
      request
    );
  }

  /**
   * Creates a new discount coupon
   * @param coupon The coupon data to be created
   * @returns Observable of the created coupon
   */
  createDiscount(coupon: CreateDiscountRequest): Observable<Coupon> {
    if (!coupon) {
      throw new Error('Coupon data is required');
    }
    if (!coupon.productName || coupon.productName.trim() === '') {
      throw new Error('Product name is required');
    }
    if (coupon.amount < 0) {
      throw new Error('Discount amount cannot be negative');
    }
    if (new Date(coupon.expiryDate) < new Date()) {
      throw new Error('Expiry date must be in the future');
    }

    const request = {
      coupon: {
        productName: coupon.productName.trim(),
        description: coupon.description,
        amount: coupon.amount,
        expiryDate: this.formatDate(coupon.expiryDate),
        isActive: coupon.isActive
      }
    };

    return this.http.post<Coupon>(
      `${this.apiUrl}/CreateDiscount`,
      request
    );
  }

  /**
   * Updates an existing discount coupon
   * @param coupon The coupon data to be updated (must include id)
   * @returns Observable of the updated coupon
   */
  updateDiscount(coupon: UpdateDiscountRequest): Observable<Coupon> {
    if (!coupon) {
      throw new Error('Coupon data is required');
    }
    if (!coupon.id || coupon.id <= 0) {
      throw new Error('Coupon ID is required and must be greater than 0');
    }
    if (!coupon.productName || coupon.productName.trim() === '') {
      throw new Error('Product name is required');
    }
    if (coupon.amount < 0) {
      throw new Error('Discount amount cannot be negative');
    }
    if (new Date(coupon.expiryDate) < new Date()) {
      throw new Error('Expiry date must be in the future');
    }

    const request = {
      coupon: {
        id: coupon.id,
        productName: coupon.productName.trim(),
        description: coupon.description,
        amount: coupon.amount,
        expiryDate: this.formatDate(coupon.expiryDate),
        isActive: coupon.isActive
      }
    };

    return this.http.post<Coupon>(
      `${this.apiUrl}/UpdateDiscount`,
      request
    );
  }

  /**
   * Deletes a discount coupon by product name
   * @param productName The name of the product whose discount should be deleted
   * @returns Observable of the delete response
   */
  deleteDiscount(productName: string): Observable<DeleteDiscountResponse> {
    if (!productName || productName.trim() === '') {
      throw new Error('Product name is required');
    }

    const request = {
      productName: productName.trim()
    };

    return this.http.post<DeleteDiscountResponse>(
      `${this.apiUrl}/DeleteDiscount`,
      request
    );
  }

  /**
   * Helper method to format a date to ISO string
   * @param date The date to format
   * @returns ISO string representation of the date
   */
  private formatDate(date: string | Date): string {
    return new Date(date).toISOString();
  }
}
