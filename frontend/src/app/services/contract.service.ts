import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface IngestResponse {
  documentId: string;
  totalChunks: number;
}

export interface QueryResult {
  documentName: string;
  score: number;
  text: string;
}

export interface QueryResponse {
  results: QueryResult[];
}

@Injectable({ providedIn: 'root' })
export class ContractService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3001/api';

  ingest(file: File): Observable<IngestResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<IngestResponse>(`${this.baseUrl}/ingest`, formData);
  }

  query(question: string): Observable<QueryResponse> {
    return this.http.post<QueryResponse>(`${this.baseUrl}/query`, { question });
  }
}
