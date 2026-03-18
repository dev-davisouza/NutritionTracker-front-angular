import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ConfigService } from '../config.service';

@Injectable({
  providedIn: 'root',
})
export class BaseApiService {
  constructor(
    protected http: HttpClient,
    public config: ConfigService,
  ) {}

  protected get apiUrl(): string {
    return this.config.apiUrl;
  }

  protected get endpoints() {
    return this.config.endpoints;
  }
}
