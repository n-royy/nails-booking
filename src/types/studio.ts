export type SpecialtyFilter =
  | 'All'
  | 'Gel-X'
  | 'Russian Manicure'
  | '3D Nail Art'
  | 'Japanese Gel'
  | 'Minimalist';

export type ServiceCategory =
  | 'Signature Manicures'
  | 'Extensions'
  | 'Nail Art Tiers'
  | 'Luxury Pedicures'
  | 'Add-Ons & Removals';

export interface PortfolioWork {
  id: string;
  artistId: string;
  title: string;
  image: string;
  imagePosition?: string;
  aspectClass: 'aspect-[3/4]' | 'aspect-[4/5]' | 'aspect-[4/4]';
  technique: string;
  durationMin: number;
  priceRange: string;
  matchedServiceId: string;
  matchedAddOnIds: string[];
  notes: string;
  collectionTag: string;
}

export interface ArtistReview {
  id: string;
  clientName: string;
  clientMeta: string;
  service: string;
  rating: number;
  quote: string;
  dateLabel: string;
}

export interface Artist {
  id: string;
  name: string;
  firstName: string;
  role: string;
  portrait: string;
  yearsExperience: number;
  instagram: string;
  studioLocation: 'SoHo, NY' | 'Austin, TX';
  rating: number;
  reviewCount: number;
  specialties: Exclude<SpecialtyFilter, 'All'>[];
  bio: string;
  signatureTechnique: string;
  portfolio: PortfolioWork[];
  reviews: ArtistReview[];
}

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  name: string;
  price: number;
  durationMin: number;
  description: string;
  isAddOn?: boolean;
  recommendedFor?: string;
}

export interface AddOnItem {
  id: string;
  name: string;
  price: number;
  durationMin: number;
  description: string;
}

export interface ScheduleDay {
  isoDate: string; // YYYY-MM-DD
  weekdayShort: string; // Mon, Tue
  dayNumber: string; // 26
  monthShort: string; // Nov
  relativeLabel: string; // Today, Tomorrow, Sat
  fullLabel: string; // Thu, Nov 26
}

export interface Booking {
  id: string;
  referenceCode: string;
  artistId: string;
  artistName: string;
  artistRole: string;
  artistPortrait: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDurationMin: number;
  addOns: AddOnItem[];
  totalPrice: number;
  totalDurationMin: number;
  isoDate: string;
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  inspoNote: string;
  studioLocation: string;
  createdAt: string;
}

export interface BookingPrefill {
  artistId?: string; // 'any' or specific artist.id
  serviceId?: string;
  addOnIds?: string[];
  isoDate?: string;
  timeSlot?: string;
  inspoNote?: string;
  initialStep?: 1 | 2 | 3 | 4;
}

export interface StudioGalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  detail: string;
}
