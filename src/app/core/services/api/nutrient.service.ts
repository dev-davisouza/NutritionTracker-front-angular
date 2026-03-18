import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { ConfigService } from '../config.service';
import { NutrientDTO } from '@/app/shared/models/food.interface';

@Injectable({
  providedIn: 'root',
})
export class NutrientService extends BaseApiService {
  constructor(http: HttpClient, config: ConfigService) {
    super(http, config);
  }

  getAllNutrients(): Observable<NutrientDTO[]> {
    return this.http.get<NutrientDTO[]>(`${this.endpoints.nutrients}`);
  }

  getNutrientById(id: number): Observable<NutrientDTO> {
    return this.http.get<NutrientDTO>(`${this.config.apiUrl}/nutrients/${id}`);
  }
}
