import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService, OrderResponse } from '../services/order.service';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders-list.component.html',
  styleUrl: './orders-list.component.scss'
})
export class OrdersListComponent implements OnInit {
  orders: OrderResponse[] = [];
  loading = false;
  error: string | null = null;
  userName = 'guest'; // Default user, should come from auth service

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = null;

    this.orderService.getOrders(this.userName).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load orders. Please try again later.';
        console.error('Error loading orders:', err);
        this.loading = false;
      }
    });
  }

  getOrderById(orderId: number): void {
    this.orderService.getOrderById(this.userName, orderId).subscribe({
      next: (order) => {
        if (order) {
          console.log('Order details:', order);
        }
      },
      error: (err) => {
        console.error('Error loading order details:', err);
      }
    });
  }

  deleteOrder(orderId: number): void {
    if (confirm('Are you sure you want to delete this order?')) {
      this.orderService.deleteOrder(orderId).subscribe({
        next: () => {
          this.orders = this.orders.filter(o => o.id !== orderId);
          console.log('Order deleted successfully');
        },
        error: (err) => {
          console.error('Error deleting order:', err);
          this.error = 'Failed to delete order';
        }
      });
    }
  }
}
