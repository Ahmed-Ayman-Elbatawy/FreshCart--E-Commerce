import { Component, inject, signal } from '@angular/core';
import { SectionTitleComponent } from '../../../../../../shared/ui/section-title/section-title.component';
import { Category } from '../../../../../categories/models/category.interface';
import { CategoriesService } from '../../../../../categories/services/categories.service';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [SectionTitleComponent, RouterLink, RouterLinkActive],
  selector: 'app-category-section',
  styleUrl: './category-section.component.css',
  templateUrl: './category-section.component.html',
})
export class CategorySectionComponent {
  private readonly categoriesService = inject(CategoriesService);

  categories = signal<Category[]>([]);

  ngOnInit(): void {
    this.getAllCategories();
  }

  getAllCategories(): void {
    this.categoriesService.getAllCategories().subscribe({
      next: (res) => {
        console.log(res);
        this.categories.set(res.data);
      },
    });
  }
}
