import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, UserRole } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly email = signal('user@starstore.com');
  readonly password = signal('user123');
  readonly error = signal<string | null>(null);
  readonly busy = signal(false);

  readonly demos = this.auth.demoAccounts; // signal

  async submit(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    const result = await this.auth.login(this.email(), this.password());
    this.busy.set(false);

    if (!result.ok) {
      this.error.set(result.error);
      return;
    }

    await this.orders.refresh();
    this.redirectAfterLogin();
  }

  async quickLogin(role: UserRole): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    await this.auth.quickLogin(role);
    this.busy.set(false);

    if (!this.auth.isLoggedIn()) {
      this.error.set('Could not reach the StarStore API. Is the backend running?');
      return;
    }

    await this.orders.refresh();
    this.redirectAfterLogin();
  }

  private redirectAfterLogin(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/orders';
    void this.router.navigateByUrl(returnUrl);
  }
}
