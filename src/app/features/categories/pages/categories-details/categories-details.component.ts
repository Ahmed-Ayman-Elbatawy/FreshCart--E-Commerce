import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CategoriesService } from '../../services/categories.service';
import { Category } from '../../models/category.interface';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-categories-details',
  styleUrl: './categories-details.component.css',
  templateUrl: './categories-details.component.html',
})
export class CategoriesDetailsComponent implements OnInit {
  private readonly categoriesService = inject(CategoriesService);

  id = input('');
  slug = input();

  category = signal<Category | null>(null);
  specificCategoryDetails = signal<Category[] | null>(null);

  ngOnInit(): void {
    this.getSpecificCategoryDetails();
    this.getCategory(this.id());
  }

  getSpecificCategoryDetails(): void {
    this.categoriesService.getAllSubcategoriesByCategoryId(this.id()).subscribe({
      next: (res) => {
        console.log(res.data);
        this.specificCategoryDetails.set(res.data);
      },
    });
  }

  getCategory(categoryId: string): void {
    this.categoriesService.getSpecificCategory(categoryId).subscribe({
      next: (res) => {
        console.log(res.data);
        this.category.set(res.data);
      },
    });
  }
}
