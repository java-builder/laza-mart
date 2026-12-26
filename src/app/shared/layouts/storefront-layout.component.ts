import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from '../components/footer.component';
import { NavbarComponent } from '../components/navbar.component';

@Component({
  selector: 'app-storefront-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './storefront-layout.component.html',
})
export class StorefrontLayoutComponent {}
