import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BrandService } from '../../services/brand.service';
import { Brand } from '../../models/brand.interface';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-brands',
  styleUrl: './brands.component.css',
  templateUrl: './brands.component.html',
})
export class BrandsComponent implements OnInit {
  private readonly brandService = inject(BrandService);
  brands = signal<Brand[]>([]);

  ngOnInit(): void {
    this.getAllBrands();
  }

  getAllBrands(): void {
    this.brandService.getAllBrands().subscribe({
      next: (res) => {
        console.log(res.data);
        this.brands.set(res.data);
      },
    });
  }
}
