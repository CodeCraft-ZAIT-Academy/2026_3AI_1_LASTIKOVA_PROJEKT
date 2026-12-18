import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Attraction } from '../../core/models/trip.models';
import { TripStateService } from '../../core/services/trip-state.service';

export interface DayPlan {
  dayNumber: number;
  items: Attraction[];
  totalHours: number;
  totalCost: number;
}

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule],
  templateUrl: './planner.html',
  styleUrl: './planner.css',
})
export class PlannerComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly tripState = inject(TripStateService);

  readonly destinations = this.tripState.destinations;
  readonly attractions = this.tripState.attractions;
  readonly selectedDestinationId = this.tripState.selectedDestinationId;
  readonly tripDays = this.tripState.tripDays;
  readonly selectedIds = this.tripState.selectedIds;
  readonly activeDestination = this.tripState.activeDestination;
  readonly plannedAttractions = this.tripState.plannedAttractions;

  savedNotice = signal<string>('');

  readonly destinationAttractions = computed(() =>
    this.attractions().filter((a) => a.destinationId === this.selectedDestinationId())
  );

  readonly totalHours = computed(() =>
    this.plannedAttractions().reduce((sum, item) => sum + item.durationHours, 0)
  );

  readonly totalCost = computed(() =>
    this.plannedAttractions().reduce((sum, item) => sum + item.priceEur, 0)
  );

  readonly dayPlans = computed<DayPlan[]>(() => {
    const validDays = Math.max(1, Math.min(21, Number(this.tripDays()) || 1));
    const items = this.plannedAttractions();
    const buckets: Attraction[][] = Array.from({ length: validDays }, () => []);

    items.forEach((item, index) => {
      buckets[index % validDays].push(item);
    });

    return buckets.map((dayItems, idx) => ({
      dayNumber: idx + 1,
      items: dayItems,
      totalHours: dayItems.reduce((sum, i) => sum + i.durationHours, 0),
      totalCost: dayItems.reduce((sum, i) => sum + i.priceEur, 0),
    }));
  });

  constructor() {
    effect(() => {
      const destParam = this.route.snapshot.queryParamMap.get('destination');
      const daysParam = Number(this.route.snapshot.queryParamMap.get('days'));

      if (destParam && this.destinations().some((d) => d.id === destParam)) {
        this.tripState.setDestination(destParam, false);
      }
      if (!Number.isNaN(daysParam) && daysParam >= 1 && daysParam <= 21) {
        this.tripState.setDays(daysParam);
      }
    });
  }

  onDestinationChange(newDestId: string): void {
    this.tripState.setDestination(newDestId, true);
    this.savedNotice.set('');
  }

  onDaysChange(value: number): void {
    this.tripState.setDays(value);
    this.savedNotice.set('');
  }

  toggleAttraction(id: number): void {
    this.tripState.toggleAttraction(id);
    this.savedNotice.set('');
  }

  isSelected(id: number): boolean {
    return this.tripState.isSelected(id);
  }

  saveCurrentPlan(): void {
    const destName = this.activeDestination().name;
    const days = this.tripDays();
    const count = this.plannedAttractions().length;

    this.tripState.addSavedTrip(
      `Plán: ${destName} (${days} dní)`,
      this.selectedDestinationId(),
      days
    );
    this.savedNotice.set(
      `Plán pre destináciu ${destName} (${days} dní, ${count} miest) bol uložený do Uložených ciest.`
    );
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied']) return;
    img.dataset['fallbackApplied'] = 'true';
    img.src = './main_foto.jpg';
  }
}