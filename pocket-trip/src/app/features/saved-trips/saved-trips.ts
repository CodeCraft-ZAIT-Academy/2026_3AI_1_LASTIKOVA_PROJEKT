import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { SavedTripItem, TripStateService } from '../../core/services/trip-state.service';

export type { SavedTripItem };

@Component({
  selector: 'app-saved-trips',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './saved-trips.html',
  styleUrl: './saved-trips.css',
})
export class SavedTripsComponent {
  private readonly router = inject(Router);
  private readonly tripState = inject(TripStateService);

  readonly destinations = this.tripState.destinations;
  readonly attractions = this.tripState.attractions;
  readonly savedTrips = this.tripState.savedTrips;

  newTripTitle = signal<string>('');
  newTripDestinationId = signal<string>('paris');
  newTripDays = signal<number>(4);

  readonly enrichedTrips = computed(() =>
    this.savedTrips().map((trip) => {
      const dest = this.destinations().find((d) => d.id === trip.destinationId);
      const places = this.attractions().filter((a) => trip.attractionIds.includes(a.id));
      const totalHours = places.reduce((sum, item) => sum + item.durationHours, 0);
      const totalCost = places.reduce((sum, item) => sum + item.priceEur, 0);
      const coverImage = places[0]?.imageUrl || './main_foto.jpg';

      return {
        ...trip,
        destinationName: dest?.name ?? trip.destinationId,
        countryName: dest?.country ?? '',
        placesCount: places.length,
        totalHours,
        totalCost,
        coverImage,
      };
    })
  );

  addSavedTrip(): void {
    const title = this.newTripTitle().trim();
    const days = Number(this.newTripDays());

    if (!title || !this.newTripDestinationId() || Number.isNaN(days) || days < 1 || days > 21) {
      return;
    }

    this.tripState.addSavedTrip(title, this.newTripDestinationId(), days);
    this.newTripTitle.set('');
    this.newTripDays.set(4);
  }

  deleteTrip(tripId: string): void {
    this.tripState.deleteSavedTrip(tripId);
  }

  openInPlanner(trip: SavedTripItem): void {
    this.tripState.setDestination(trip.destinationId, false);
    this.tripState.setDays(trip.days);
    this.router.navigate(['/planner'], {
      queryParams: {
        destination: trip.destinationId,
        days: trip.days,
      },
    });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied']) return;
    img.dataset['fallbackApplied'] = 'true';
    img.src = './main_foto.jpg';
  }
}