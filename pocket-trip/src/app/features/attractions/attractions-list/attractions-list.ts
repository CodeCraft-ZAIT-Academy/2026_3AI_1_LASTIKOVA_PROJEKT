import { Component, computed, inject, Pipe, PipeTransform, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TripStateService } from '../../../core/services/trip-state.service';

@Pipe({
  name: 'durationFormat',
  standalone: true,
})
export class DurationFormatPipe implements PipeTransform {
  transform(duration: number | null | undefined): string {
    if (duration === null || duration === undefined || Number.isNaN(duration) || duration <= 0) {
      return '—';
    }

    const hours = Math.floor(duration);
    const minutes = Math.round((duration - hours) * 60);

    if (hours === 0) return `${minutes} min`;
    if (minutes === 0) return `${hours} hod`;
    return `${hours} hod ${minutes} min`;
  }
}

@Component({
  selector: 'app-attractions-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, DurationFormatPipe],
  templateUrl: './attractions-list.html',
  styleUrl: './attractions-list.css',
})
export class AttractionsListComponent {
  private readonly tripState = inject(TripStateService);

  readonly destinations = this.tripState.destinations;
  readonly attractions = this.tripState.attractions;
  readonly selectedIds = this.tripState.selectedIds;
  readonly selectedDestinationId = this.tripState.selectedDestinationId;
  readonly selectedDestination = this.tripState.selectedDestinationId;
  readonly plannedAttractions = this.tripState.plannedAttractions;

  readonly selectedCategory = signal<string>('all');
  readonly searchQuery = signal<string>('');

  readonly categories = ['pamiatky', 'múzeá', 'príroda'];

  readonly filteredAttractions = computed(() => {
    const destId = this.selectedDestinationId();
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();

    return this.attractions().filter((item) => {
      const matchesDest = !destId || destId === 'all' || item.destinationId === destId;
      const matchesCategory = !category || category === 'all' || item.category === category;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query);

      return matchesDest && matchesCategory && matchesQuery;
    });
  });

  readonly totalSelectedHours = computed(() =>
    this.plannedAttractions().reduce((sum, item) => sum + item.durationHours, 0)
  );

  readonly totalSelectedCost = computed(() =>
    this.plannedAttractions().reduce((sum, item) => sum + item.priceEur, 0)
  );

  onDestinationChange(destId: string): void {
    this.tripState.setDestination(destId, false);
  }

  resetFilters(): void {
    this.tripState.setDestination('all', false);
    this.selectedCategory.set('all');
    this.searchQuery.set('');
  }

  toggleAttraction(id: number): void {
    this.tripState.toggleAttraction(id);
  }

  isSelected(id: number): boolean {
    return this.tripState.isSelected(id);
  }

  getDestinationName(destinationId: string): string {
    return (
      this.destinations().find((dest) => dest.id === destinationId)?.name ?? destinationId
    );
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied']) return;
    img.dataset['fallbackApplied'] = 'true';
    img.src = './main_foto.jpg';
  }
}