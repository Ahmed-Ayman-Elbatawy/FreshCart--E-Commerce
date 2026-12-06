import { AuthService } from './features/auth/services/auth.service';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxSpinnerComponent } from 'ngx-spinner';
import { NavbarComponent } from './layouts/navbar/navbar.component';
import { FooterComponent } from './layouts/footer/footer.component';
import { register } from 'swiper/element/bundle';
import { isPlatformBrowser } from '@angular/common';

@Component({
  imports: [RouterOutlet, NgxSpinnerComponent, NavbarComponent, FooterComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('E-Commerce');

  protected readonly authService = inject(AuthService);
  protected readonly pLATFORM_ID = inject(PLATFORM_ID);

  ngOnInit(): void {
    if (isPlatformBrowser(this.pLATFORM_ID)) {
      if (localStorage.getItem('EC-token')) {
        this.authService.isLogged.set(true);
      }
      if (localStorage.getItem('EC-User')) {
        this.authService.user.set(JSON.parse(localStorage.getItem('EC-User')!));
      }
    }

    register();
  }
}
