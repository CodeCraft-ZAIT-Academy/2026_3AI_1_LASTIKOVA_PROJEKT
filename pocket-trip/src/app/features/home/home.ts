import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Attraction, Destination } from '../../core/models/trip.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  private readonly router = inject(Router);

  readonly heroVideoUrl = signal<string>('/videos/train-window.mp4');

  // NOVA DESTINÁCIA
  readonly destinations = signal<Destination[]>([
    {
      id: 'paris',
      name: 'Paríž',
      country: 'Francúzsko',
      heroImageUrl: '/videos/train-window.mp4',
      tagline: 'Objav ikonické pamiatky, umenie a kaviarne v dokonalom dennom rytme.',
      recommendedDays: 5,
    },
    {
      id: 'rome',
      name: 'Rím',
      country: 'Taliansko',
      heroImageUrl: '/videos/train-window.mp4',
      tagline: 'Antická história, námestia a pravá talianska gastronómia na každom kroku.',
      recommendedDays: 4,
    },
    {
      id: 'tokyo',
      name: 'Tokio',
      country: 'Japonsko',
      heroImageUrl: '/videos/train-window.mp4',
      tagline: 'Spojenie tradičných chrámov a futuristických štvrtí bez stresu z presunov.',
      recommendedDays: 6,
    },
  ]);

  // NOVA ATRAKCIA 
  readonly attractions = signal<Attraction[]>([
    {
      id: 1,
      destinationId: 'paris',
      name: 'Eiffelova veža',
      category: 'pamiatky',
      durationHours: 2.5,
      priceEur: 29,
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?auto=format&fit=crop&w=800&q=80',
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
      imageUrl: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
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
      imageUrl: 'https://images.unsplash.com/photo-1550340499-a5c60304e264?auto=format&fit=crop&w=800&q=80',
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
      imageUrl: 'https://images.unsplash.com/photo-1503917988258-f87a78e3c995?auto=format&fit=crop&w=800&q=80',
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
      imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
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
      imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=800&q=80',
      shortDescription: 'Najstarší budhistický chrám v Tokiu s tradičnou nákupnou ulicou Nakamise.',
      mustSee: true,
    },
  ]);

  // Aktuálne zvolené hodnoty vo formulári na stránke
  selectedDestinationId = signal<string>('paris');
  tripDays = signal<number>(5);
  selectedIds = signal<number[]>([1, 2, 3, 4]);

  readonly activeDestination = computed(() =>
    this.destinations().find((d) => d.id === this.selectedDestinationId()) ?? this.destinations()[0]
  );

  readonly featuredAttractions = computed(() =>
    this.attractions()
      .filter((a) => a.destinationId === this.selectedDestinationId())
      .slice(0, 4)
  );

  readonly totalSelectedHours = computed(() =>
    this.attractions()
      .filter((a) => this.selectedIds().includes(a.id))
      .reduce((sum, item) => sum + item.durationHours, 0)
  );

  readonly totalSelectedCost = computed(() =>
    this.attractions()
      .filter((a) => this.selectedIds().includes(a.id))
      .reduce((sum, item) => sum + item.priceEur, 0)
  );

  readonly avgAttractionsPerDay = computed(() => {
    const days = Math.max(1, this.tripDays());
    return (this.selectedIds().length / days).toFixed(1);
  });

  onDestinationChange(newId: string): void {
    this.selectedDestinationId.set(newId);
    const dest = this.destinations().find((d) => d.id === newId);
    if (dest) {
      this.tripDays.set(dest.recommendedDays);
    }
    const defaultForDest = this.attractions()
      .filter((a) => a.destinationId === newId)
      .map((a) => a.id);
    this.selectedIds.set(defaultForDest);
  }

  toggleAttraction(id: number): void {
    this.selectedIds.update((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
    );
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  generateItinerary(): void {
    if (this.tripDays() < 1 || this.tripDays() > 21) return;
    this.router.navigate(['/planner'], {
      queryParams: {
        destination: this.selectedDestinationId(),
        days: this.tripDays(),
      },
    });
  }
}