import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import { Attraction, Destination } from '../models/trip.models';

export interface TripsCatalogResponse {
  destinations: Destination[];
  attractions: Attraction[];
}

@Injectable({
  providedIn: 'root',
})
export class TripApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000';

  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadCatalog() {
    this._loading.set(true);
    this._error.set(null);

    return this.http.get<TripsCatalogResponse>(`${this.apiUrl}/catalog`).pipe(
      tap(() => {
        this._error.set(null);
      }),
      catchError(() => {
        this._error.set(
          'Nepodarilo sa načítať aktuálne dáta zo servera. Používajú sa predvolené údaje.'
        );
        return of<TripsCatalogResponse | null>(null);
      }),
      finalize(() => {
        this._loading.set(false);
      })
    );
  }
}