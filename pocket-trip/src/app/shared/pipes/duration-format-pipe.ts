import { Pipe, PipeTransform } from '@angular/core';

Pipe({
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