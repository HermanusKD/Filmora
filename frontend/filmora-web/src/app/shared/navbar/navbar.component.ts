import { Component, inject } from '@angular/core';

import { Router, RouterLink, RouterLinkActive } from '@angular/router';



import { AuthService } from '../../core/services/auth.service';

import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,

  imports: [RouterLink, RouterLinkActive],

  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);

  private router = inject(Router);

  logout(): void {
    this.authService.logout();

    this.router.navigate(['/']);
  }
}
