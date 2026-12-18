import { Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TripStateService } from '../../../core/services/trip-state.service';

@Component({
  selector: 'app-attraction-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './attraction-detail.html',
  styleUrl: './attraction-detail.css',
})
export class AttractionDetailComponent {
  private readonly tripState = inject(TripStateService);

  readonly id = input<string>();

  readonly destinations = this.tripState.destinations;
  readonly attractions = this.tripState.attractions;
  readonly selectedIds = this.tripState.selectedIds;

  readonly attraction = computed(() => {
    const rawId = Number(this.id());
    return this.attractions().find((item) => item.id === rawId) ?? this.attractions()[0];
  });

  readonly destination = computed(() => {
    const current = this.attraction();
    return (
      this.destinations().find((dest) => dest.id === current?.destinationId) ??
      this.destinations()[0]
    );
  });

  readonly isSelected = computed(() => {
    const current = this.attraction();
    return current ? this.selectedIds().includes(current.id) : false;
  });

  toggleSelected(): void {
    const current = this.attraction();
    if (!current) return;

    this.tripState.toggleAttraction(current.id);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied']) return;
    img.dataset['fallbackApplied'] = 'true';
    img.src = './main_foto.jpg';
  }
}