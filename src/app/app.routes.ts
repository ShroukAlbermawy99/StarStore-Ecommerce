import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home/home.page';
import { CheckoutPageComponent } from './pages/checkout/checkout.page';
import { CartPageComponent } from './pages/cart/cart.page';
import { OrdersPageComponent } from './pages/orders/orders.page';
import { LoginPageComponent } from './pages/login/login.page';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'login', component: LoginPageComponent },
  { path: 'cart', component: CartPageComponent },
  { path: 'orders', component: OrdersPageComponent, canActivate: [authGuard] },
  { path: 'pay', component: CheckoutPageComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
