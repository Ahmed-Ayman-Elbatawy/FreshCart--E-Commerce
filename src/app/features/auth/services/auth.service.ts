import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { User } from '../models/user.interface';

@Service()
export class AuthService {
  private readonly httpClient = inject(HttpClient);

  isLogged = signal(false);

  user = signal<User | null>(null);

  signUp(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + `auth/signup`, data);
  }

  signIn(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + `auth/signin`, data);
  }

  forgotPasswords(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + 'auth/forgotPasswords', data);
  }
  verifyResetCode(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + 'auth/verifyResetCode', data);
  }
  resetPassword(data: object): Observable<any> {
    return this.httpClient.put(environment.baseUrlV1 + 'auth/resetPassword', data);
  }
  verifyToken(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `auth/verifyToken`);
  }

  updateUserData(data: object): Observable<any> {
    return this.httpClient.put(environment.baseUrlV1 + `users/updateMe/`, data);
  }

  updateLoggedUserPass(data: object): Observable<any> {
    return this.httpClient.put(environment.baseUrlV1 + `users/changeMyPassword`, data);
  }

  removeAddress(addressId: string): Observable<any> {
    return this.httpClient.delete(environment.baseUrlV1 + `addresses/${addressId}`, {});
  }

  getAddress(addressId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `addresses/${addressId}`);
  }

  addAddress(data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + `addresses`, data);
  }

  getAllAddress(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `addresses`);
  }
}
