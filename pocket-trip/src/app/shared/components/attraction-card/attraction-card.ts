import { Component, input, output, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Attraction } from '../../../core/models/trip.models';

@Pipe({
  name: 'durationFormat',
  standalone: true,
})
export class DurationFormatPipe implements PipeTransform {
  transform(minutes: number): string {
    if (!minutes) return '0 min';

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes} min`;
    if (remainingMinutes === 0) return `${hours} h`;
    return `${hours} h ${remainingMinutes} min`;
  }
}

@Component({
  selector: 'app-attraction-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './attraction-card.html',
  styleUrl: './attraction-card.css',
})
export class AttractionCardComponent {
  readonly attraction = input.required<Attraction>();
  readonly selected = input<boolean>(false);
  readonly showDestination = input<boolean>(true);

  readonly toggleSelect = output<number>();

  onToggle(): void {
    this.toggleSelect.emit(this.attraction().id);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallbackApplied']) return;
    img.dataset['fallbackApplied'] = 'true';
    img.src = './main_foto.jpg';
  }
}