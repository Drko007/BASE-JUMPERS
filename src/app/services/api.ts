/**
 * Backend contract. The UI only talks to this interface, so swapping the mock
 * for Supabase (or any HTTP API) is a one-file change in services/index.ts.
 */
import type {
  AdminStats,
  Booking,
  BookingStatus,
  CreateBookingInput,
  CreateReportInput,
  CreateReviewInput,
  Professional,
  ProfessionalProfilePatch,
  ProfessionalSearchParams,
  ProfessionalStatus,
  Report,
  Review,
  Session,
  UserRole,
} from '../data/types';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'not_found'
      | 'unauthorized'
      | 'forbidden'
      | 'invalid'
      | 'conflict'
      | 'unavailable' = 'invalid'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface OtpRequestResult {
  /** Only populated by the mock backend so the demo can show the code. */
  devCode?: string;
}

export interface VerifyOtpOptions {
  /** Used to create the account on first sign-in. */
  name?: string;
  role?: Exclude<UserRole, 'admin'>;
}

export interface AuthApi {
  requestOtp(phone: string): Promise<OtpRequestResult>;
  verifyOtp(phone: string, code: string, opts?: VerifyOtpOptions): Promise<Session>;
  getSession(): Promise<Session | null>;
  signOut(): Promise<void>;
}

export interface ProfessionalsApi {
  search(params?: ProfessionalSearchParams): Promise<Professional[]>;
  get(id: string): Promise<Professional | null>;
  getByUserId(userId: string): Promise<Professional | null>;
  updateProfile(id: string, patch: ProfessionalProfilePatch): Promise<Professional>;
  setStatus(id: string, status: ProfessionalStatus): Promise<Professional>;
}

export interface BookingsApi {
  listForCustomer(customerId: string): Promise<Booking[]>;
  listForProfessional(professionalId: string): Promise<Booking[]>;
  listAll(): Promise<Booking[]>;
  get(id: string): Promise<Booking | null>;
  create(input: CreateBookingInput): Promise<Booking>;
  setStatus(id: string, status: BookingStatus, opts?: { price?: number }): Promise<Booking>;
}

export interface ReviewsApi {
  listForProfessional(professionalId: string): Promise<Review[]>;
  create(input: CreateReviewInput): Promise<Review>;
}

export interface SavedApi {
  list(userId: string): Promise<Professional[]>;
  isSaved(userId: string, professionalId: string): Promise<boolean>;
  /** Returns the new saved state. */
  toggle(userId: string, professionalId: string): Promise<boolean>;
}

export interface ReportsApi {
  list(): Promise<Report[]>;
  create(input: CreateReportInput): Promise<Report>;
  resolve(id: string): Promise<Report>;
}

export interface AdminApi {
  stats(): Promise<AdminStats>;
}

export interface Api {
  auth: AuthApi;
  professionals: ProfessionalsApi;
  bookings: BookingsApi;
  reviews: ReviewsApi;
  saved: SavedApi;
  reports: ReportsApi;
  admin: AdminApi;
}
