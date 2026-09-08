export const SKILLS = ['Electrician', 'Plumber', 'Cleaner'] as const;
export type Skill = (typeof SKILLS)[number];

export const AVAILABILITIES = [
  'Available Now',
  'Available Today',
  'Available Tomorrow',
  'Busy',
] as const;
export type Availability = (typeof AVAILABILITIES)[number];

/** Admin-controlled trust state. Only "verified" professionals appear in search. */
export type ProfessionalStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export interface Professional {
  id: string;
  /** Auth user that owns this profile. */
  userId: string;
  name: string;
  avatar: string;
  phone: string;
  skill: Skill;
  rating: number;
  reviewCount: number;
  /** Placeholder until geolocation lands; km from the searching user. */
  distance: number;
  yearsOfExperience: number;
  status: ProfessionalStatus;
  location: string;
  bio: string;
  hourlyRate: number;
  availability: Availability;
  portfolioImages: string[];
  servicesOffered: string[];
  completedJobs: number;
  createdAt: string;
}

export const isVerified = (p: Pick<Professional, 'status'>) => p.status === 'verified';

export interface Review {
  id: string;
  professionalId: string;
  bookingId?: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  rating: number;
  comment: string;
  date: string;
  serviceType: string;
}

export const BOOKING_STATUSES = [
  'pending',
  'accepted',
  'in-progress',
  'completed',
  'declined',
  'cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ['pending', 'accepted', 'in-progress'];

export interface Booking {
  id: string;
  professionalId: string;
  customerId: string;
  serviceType: string;
  description: string;
  location: string;
  status: BookingStatus;
  images?: string[];
  createdAt: string;
  scheduledDate?: string;
  price?: number;
  reviewed?: boolean;
}

export type UserRole = 'customer' | 'professional' | 'admin';

export interface User {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email?: string;
  role: UserRole;
  createdAt: string;
}

export interface Session {
  user: User;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  professionalId?: string;
  bookingId?: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface AdminStats {
  totalProfessionals: number;
  pendingVerifications: number;
  totalBookings: number;
  completedBookings: number;
  openReports: number;
  averageRating: number;
}

/* ---- Inputs ---- */

export interface ProfessionalSearchParams {
  query?: string;
  skill?: Skill | '';
  minRating?: number;
  availability?: Availability | '';
  sortBy?: 'distance' | 'rating' | 'price';
  /** Admin views pass true to include non-verified profiles. */
  includeUnverified?: boolean;
}

export interface CreateBookingInput {
  professionalId: string;
  customerId: string;
  serviceType: string;
  description: string;
  location: string;
  scheduledDate?: string;
  images?: File[];
}

export interface CreateReviewInput {
  bookingId: string;
  professionalId: string;
  customerId: string;
  rating: number;
  comment: string;
}

export interface CreateReportInput {
  reporterId: string;
  professionalId?: string;
  bookingId?: string;
  reason: string;
  details: string;
}

export type ProfessionalProfilePatch = Partial<
  Pick<
    Professional,
    'bio' | 'hourlyRate' | 'availability' | 'location' | 'servicesOffered' | 'yearsOfExperience'
  >
>;
