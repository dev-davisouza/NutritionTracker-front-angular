// src/app/core/services/api/user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import { UserDTO, UserUpdateDTO } from '@/app/shared/models/user.interface';

@Injectable({
  providedIn: 'root',
})
export class UserService extends BaseApiService {
  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  getUserById(id: number): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${this.endpoints.users}/${id}`);
  }

  updateUser(id: number, userData: UserUpdateDTO): Observable<UserDTO> {
    return this.http.put<UserDTO>(`${this.endpoints.users}/${id}`, userData);
  }

  updateUserWeight(id: number, weight: number): Observable<UserDTO> {
    return this.http.patch<UserDTO>(`${this.endpoints.users}/${id}/weight`, null, {
      params: { weight: weight.toString() },
    });
  }

  updateUserActivityLevel(id: number, activityLevel: string): Observable<UserDTO> {
    return this.http.patch<UserDTO>(`${this.endpoints.users}/${id}/activity-level`, null, {
      params: { activityLevel },
    });
  }

  checkEmailExists(email: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.endpoints.users}/check-email`, {
      params: { email },
    });
  }

  checkUsernameExists(username: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.endpoints.users}/check-username`, {
      params: { username },
    });
  }
}
