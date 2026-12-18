import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Destination } from '../../core/models/trip.models';
import { TripStateService } from '../../core/services/trip-state.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly tripState = inject(TripStateService);

  readonly destinations = this.tripState.destinations;
  readonly attractions = this.tripState.attractions;
  readonly selectedIds = this.tripState.selectedIds;
  readonly selectedDestinationId = this.tripState.selectedDestinationId;
  readonly tripDays = this.tripState.tripDays;
  readonly activeDestination = this.tripState.activeDestination;
  readonly savedTrips = this.tripState.savedTrips;

  readonly featuredAttractions = computed(() => this.attractions().slice(0, 3));

  onDestinationChange(newDestId: string): void {
    this.tripState.setDestination(newDestId, true);
  }

  onDaysChange(value: number | Event): void {
    const rawValue =
      typeof value === 'number'
        ? value
        : Number((value.target as HTMLInputElement | null)?.value);
    if (!Number.isNaN(rawValue)) {
      this.tripState.setDays(rawValue);
    }
  }

  isSelected(id: number): boolean {
    return this.tripState.isSelected(id);
  }

  toggleAttraction(id: number): void {
    this.tripState.toggleAttraction(id);
  }

  selectDestinationAndPlan(dest: Destination): void {
    this.tripState.setDestination(dest.id, true);
    this.router.navigate(['/planner'], {
      queryParams: {
        destination: dest.id,
        days: dest.recommendedDays,
      },
    });
  }

  generateItinerary(): void {
    this.router.navigate(['/planner'], {
      queryParams: {
        destination: this.selectedDestinationId(),
        days: this.tripDays(),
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