import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';

@Service()
export class BrandService {
  private readonly httpClient = inject(HttpClient);

  getAllBrands(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + 'brands');
  }

  getSpecificBrands(brandId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `brands/${brandId}`);
  }
}
