import { Routes } from '@angular/router';
import { ProductListComponent } from './components/product-list.component';
import { OrdersListComponent } from './components/orders-list.component';
import { BasketComponent } from './components/basket.component';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: 'products', component: ProductListComponent },
  { path: 'basket', component: BasketComponent },
  { path: 'orders', component: OrdersListComponent }
];
