import { computed, effect, Injectable, signal } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { Attraction, Destination } from '../models/trip.models';

export interface SavedTripItem {
  id: string;
  title: string;
  destinationId: string;
  days: number;
  attractionIds: number[];
  createdAt: string;
}

const STORAGE_KEY_SELECTED = 'pockettrip_selected_ids_v1';
const STORAGE_KEY_DAYS = 'pockettrip_days_v1';
const STORAGE_KEY_DEST = 'pockettrip_dest_v1';
const STORAGE_KEY_SAVED = 'pockettrip_saved_trips_v1';

// P01 
@Injectable({
  providedIn: 'root',
})
export class TripStateService {
  private readonly _destinations = signal<Destination[]>([
    {
      id: 'paris',
      name: 'Paríž',
      country: 'Francúzsko',
      heroImageUrl: './main_foto.jpg',
      tagline: 'Objav ikonické pamiatky, umenie a kaviarne v dokonalom dennom rytme.',
      recommendedDays: 5,
    },
    {
      id: 'rome',
      name: 'Rím',
      country: 'Taliansko',
      heroImageUrl: './main_foto.jpg',
      tagline: 'Antická história, námestia a pravá talianska gastronómia na každom kroku.',
      recommendedDays: 4,
    },
    {
      id: 'tokyo',
      name: 'Tokio',
      country: 'Japonsko',
      heroImageUrl: './main_foto.jpg',
      tagline: 'Spojenie tradičných chrámov a futuristických štvrtí bez stresu z presunov.',
      recommendedDays: 6,
    },
  ]);

  private readonly _attractions = signal<Attraction[]>([
    {
      id: 1,
      destinationId: 'paris',
      name: 'Eiffelova veža',
      category: 'pamiatky',
      durationHours: 2.5,
      priceEur: 29,
      rating: 4.9,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Symbol Paríža s panoramatickým výhľadom na celé mesto z troch poschodí.',
      mustSee: true,
    },
    {
      id: 2,
      destinationId: 'paris',
      name: 'Múzeum Louvre',
      category: 'múzeá',
      durationHours: 3.5,
      priceEur: 22,
      rating: 4.8,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Najväčšie múzeum umenia na svete s Monou Lisou a sklenenou pyramídou.',
      mustSee: true,
    },
    {
      id: 3,
      destinationId: 'paris',
      name: 'Bazilika Sacré-Cœur & Montmartre',
      category: 'pamiatky',
      durationHours: 2,
      priceEur: 0,
      rating: 4.8,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Umelecká štvrť plná uličiek, pouličných maliarov a výhľadu na Paríž.',
      mustSee: true,
    },
    {
      id: 4,
      destinationId: 'paris',
      name: 'Plavba po Seine',
      category: 'príroda',
      durationHours: 1.5,
      priceEur: 18,
      rating: 4.7,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Oddychová vyhliadková plavba popri Notre-Dame, Musée d’Orsay a mostoch.',
      mustSee: true,
    },
    {
      id: 5,
      destinationId: 'rome',
      name: 'Koloseum a Forum Romanum',
      category: 'pamiatky',
      durationHours: 3,
      priceEur: 24,
      rating: 4.9,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Najznámejší rímsky amfiteáter a srdce antického Ríma.',
      mustSee: true,
    },
    {
      id: 6,
      destinationId: 'tokyo',
      name: 'Chrám Sensó-dži (Asakusa)',
      category: 'pamiatky',
      durationHours: 2,
      priceEur: 0,
      rating: 4.8,
      imageUrl: './main_foto.jpg',
      shortDescription: 'Najstarší budhistický chrám v Tokiu s tradičnou nákupnou ulicou Nakamise.',
      mustSee: true,
    },
  ]);

  private readonly _selectedDestinationId = signal<string>(this.readDest());
  private readonly _tripDays = signal<number>(this.readDays());
  private readonly _selectedIds = signal<number[]>(this.readSelectedIds());
  private readonly _savedTrips = signal<SavedTripItem[]>(this.readSavedTrips());

  readonly destinations = this._destinations.asReadonly();
  readonly attractions = this._attractions.asReadonly();
  readonly selectedDestinationId = this._selectedDestinationId.asReadonly();
  readonly tripDays = this._tripDays.asReadonly();
  readonly selectedIds = this._selectedIds.asReadonly();
  readonly savedTrips = this._savedTrips.asReadonly();

  // P02 
  readonly activeDestination = computed(
    () =>
      this.destinations().find((d) => d.id === this.selectedDestinationId()) ??
      this.destinations()[0]
  );

  readonly plannedAttractions = computed(() =>
    this.attractions().filter((a) => this.selectedIds().includes(a.id))
  );

  // P03
  constructor() {
    effect(() => {
      this.writeStorage(STORAGE_KEY_DEST, this.selectedDestinationId());
    });
    effect(() => {
      this.writeStorage(STORAGE_KEY_DAYS, String(this.tripDays()));
    });
    effect(() => {
      this.writeStorage(STORAGE_KEY_SELECTED, JSON.stringify(this.selectedIds()));
    });
    effect(() => {
      this.writeStorage(STORAGE_KEY_SAVED, JSON.stringify(this.savedTrips()));
    });
  }

  setDestination(destId: string, syncDaysAndSelection = false): void {
    this._selectedDestinationId.set(destId);
    if (!syncDaysAndSelection) return;

    const dest = this.destinations().find((d) => d.id === destId);
    if (dest) {
      this._tripDays.set(dest.recommendedDays);
    }
    const matchingIds = this.attractions()
      .filter((a) => a.destinationId === destId)
      .map((a) => a.id);
    this._selectedIds.set(matchingIds);
  }

  setDays(days: number): void {
    const num = Number(days);
    if (!Number.isNaN(num)) {
      this._tripDays.set(Math.max(1, Math.min(21, num)));
    }
  }

  toggleAttraction(id: number): void {
    this._selectedIds.update((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
    );
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  // P04 
  addSavedTrip(title: string, destinationId: string, days: number): void {
    const validDays = Math.max(1, Math.min(21, Number(days) || 1));
    const defaultIds = this.attractions()
      .filter((a) => a.destinationId === destinationId)
      .map((a) => a.id);
    const destName = this.destinations().find((d) => d.id === destinationId)?.name ?? 'Cesta';
    const finalTitle = title.trim() || `Výlet: ${destName} (${validDays}d)`;

    const nextTrip: SavedTripItem = {
      id: uuidv4(),
      title: finalTitle,
      destinationId,
      days: validDays,
      attractionIds: defaultIds,
      createdAt: new Date().toISOString(),
    };

    this._savedTrips.update((list) => [nextTrip, ...list]);
  }

  deleteSavedTrip(tripId: string): void {
    this._savedTrips.update((list) => list.filter((trip) => trip.id !== tripId));
  }

  private readDest(): string {
    try {
      return localStorage.getItem(STORAGE_KEY_DEST) || 'paris';
    } catch {
      return 'paris';
    }
  }

  private readDays(): number {
    try {
      const raw = Number(localStorage.getItem(STORAGE_KEY_DAYS));
      return raw >= 1 && raw <= 21 ? raw : 4;
    } catch {
      return 4;
    }
  }

  private readSelectedIds(): number[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SELECTED);
      if (!raw) return [1, 2, 3, 4];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [1, 2, 3, 4];
      return parsed.filter((item): item is number => typeof item === 'number');
    } catch {
      return [1, 2, 3, 4];
    }
  }

  private readSavedTrips(): SavedTripItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVED);
      if (!raw) {
        return [
          {
            id: 'trip-1',
            title: 'Jarný víkend v Paríži',
            destinationId: 'paris',
            days: 4,
            attractionIds: [1, 2, 3, 4],
            createdAt: '2026-03-15T10:00:00.000Z',
          },
          {
            id: 'trip-2',
            title: 'Antický skok do Ríma',
            destinationId: 'rome',
            days: 3,
            attractionIds: [5],
            createdAt: '2026-04-02T14:30:00.000Z',
          },
        ];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SavedTripItem[]) : [];
    } catch {
      return [];
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
    }
  }
}