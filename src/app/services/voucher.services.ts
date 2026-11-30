import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {  VoucherRequest, VoucherResponse } from '../models/voucher';

@Injectable({ providedIn: 'root' })
export class VoucherService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/voucher';

  getAll(): Observable<VoucherResponse[]> {
    return this.http.get<VoucherResponse[]>(this.apiUrl);
  }

  /*getById(id: number): Observable<StoreResponse> {
    return this.http.get<StoreResponse>(`${this.apiUrl}/${id}`);
  }*/
  create(voucher: VoucherRequest): Observable<VoucherResponse> {
    return this.http.post<VoucherResponse>(this.apiUrl, voucher);
  }
  deleted(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
