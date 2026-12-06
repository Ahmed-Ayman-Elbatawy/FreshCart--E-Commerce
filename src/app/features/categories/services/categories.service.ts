import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Service()
export class CategoriesService {
  private readonly httpClient = inject(HttpClient);

  getAllCategories(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + 'categories');
  }

  getSpecificCategory(categoryId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `categories/${categoryId}`);
  }

  getAllSubcategories(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + 'subcategories');
  }

  getSpecificSubcategory(subcategoryId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `subcategories/${subcategoryId}`);
  }

  getAllSubcategoriesByCategoryId(categoryId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `categories/${categoryId}/subcategories`);
  }
}
