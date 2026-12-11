export type AttractionCategory = 'pamiatky' | 'múzeá' | 'príroda' | 'gastronómia';

export interface Attraction {
  id: number;
  destinationId: string;
  name: string;
  category: AttractionCategory;
  durationHours: number;
  priceEur: number;
  rating: number;
  imageUrl: string;
  shortDescription: string;
  mustSee: boolean;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  heroImageUrl: string;
  tagline: string;
  recommendedDays: number;
}