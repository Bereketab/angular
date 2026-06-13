// header.component.ts
import { Component, inject } from '@angular/core';
import { ThemeService } from '../../core /services/theme.service';
import { AuthService } from '../../core /services/auth.service';
import { RouterLink, RouterLinkActive } from '@angular/router';


@Component({
  selector: 'app-header-component',
  standalone: true,
  imports: [RouterLink,RouterLinkActive],
  templateUrl: './header-component.component.html',
  styleUrl: './header-component.component.css'
})

export class HeaderComponentComponent {
 protected themeService =inject(ThemeService)

protected authService = inject(AuthService);

  logout(): void {
    this.authService.logout();
  }
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}