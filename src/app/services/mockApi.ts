/**
 * In-browser backend. Keeps a JSON snapshot in localStorage so state survives
 * reloads, which makes the demo feel real and lets the UI be built against the
 * final Api contract before Supabase is wired in.
 */
import {
  ACTIVE_BOOKING_STATUSES,
  isVerified,
  type AdminStats,
  type Booking,
  type BookingStatus,
  type Professional,
  type ProfessionalStatus,
  type Report,
  type Review,
  type Session,
  type User,
} from '../data/types';
import * as seed from '../data/mockData';
import { normalizeKenyanPhone } from '@/lib/phone';
import { ApiError, type Api } from './api';

interface Store {
  users: User[];
  professionals: Professional[];
  bookings: Booking[];
  reviews: Review[];
  reports: Report[];
  saved: Record<string, string[]>;
  sessionUserId: string | null;
  pendingOtp: Record<string, string>;
}

export interface MockApiOptions {
  /** Simulated network latency in ms. Tests pass 0. */
  latency?: number;
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  storageKey?: string;
}

const STORAGE_VERSION = 2;

const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ['accepted', 'declined', 'cancelled'],
  accepted: ['in-progress', 'completed', 'cancelled'],
  'in-progress': ['completed', 'cancelled'],
  completed: [],
  declined: [],
  cancelled: [],
};

function freshStore(): Store {
  return {
    users: structuredClone(seed.users),
    professionals: structuredClone(seed.professionals),
    bookings: structuredClone(seed.bookings),
    reviews: structuredClone(seed.reviews),
    reports: structuredClone(seed.reports),
    saved: structuredClone(seed.savedProfessionals),
    sessionUserId: null,
    pendingOtp: {},
  };
}

function newId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

export function createMockApi(options: MockApiOptions = {}): Api & { reset(): void } {
  const latency = options.latency ?? 150;
  const storageKey = options.storageKey ?? `fundiconnect.mock.v${STORAGE_VERSION}`;
  const storage =
    options.storage === undefined
      ? typeof localStorage !== 'undefined'
        ? localStorage
        : null
      : options.storage;

  let store: Store = load();

  function load(): Store {
    if (!storage) return freshStore();
    try {
      const raw = storage.getItem(storageKey);
      if (!raw) return freshStore();
      const parsed = JSON.parse(raw) as Store;
      if (!parsed.users || !parsed.professionals) return freshStore();
      return parsed;
    } catch {
      return freshStore();
    }
  }

  function persist() {
    if (!storage) return;
    try {
      storage.setItem(storageKey, JSON.stringify(store));
    } catch {
      /* quota exceeded or private mode: keep in-memory state only */
    }
  }

  const wait = () =>
    latency > 0 ? new Promise<void>((r) => setTimeout(r, latency)) : Promise.resolve();

  async function run<T>(fn: () => T): Promise<T> {
    await wait();
    const result = fn();
    persist();
    return structuredClone(result);
  }

  const findProfessional = (id: string) => store.professionals.find((p) => p.id === id);
  const findUser = (id: string) => store.users.find((u) => u.id === id);

  function recomputeRating(professionalId: string) {
    const pro = findProfessional(professionalId);
    if (!pro) return;
    const list = store.reviews.filter((r) => r.professionalId === professionalId);
    pro.reviewCount = list.length;
    pro.rating =
      list.length === 0
        ? 0
        : Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10;
  }

  const api: Api & { reset(): void } = {
    reset() {
      store = freshStore();
      persist();
    },

    auth: {
      async requestOtp(phoneInput) {
        return run(() => {
          const phone = normalizeKenyanPhone(phoneInput);
          if (!phone) throw new ApiError('Enter a valid Kenyan mobile number', 'invalid');
          store.pendingOtp[phone] = seed.DEMO_OTP;
          return { devCode: seed.DEMO_OTP };
        });
      },
      async verifyOtp(phoneInput, code, opts) {
        return run(() => {
          const phone = normalizeKenyanPhone(phoneInput);
          if (!phone) throw new ApiError('Enter a valid Kenyan mobile number', 'invalid');
          if (store.pendingOtp[phone] !== code.trim()) {
            throw new ApiError('Incorrect code. Please try again.', 'unauthorized');
          }
          delete store.pendingOtp[phone];

          let user = store.users.find((u) => u.phone === phone);
          if (!user) {
            const name = opts?.name?.trim();
            if (!name) throw new ApiError('Tell us your name to create an account', 'invalid');
            user = {
              id: newId('user'),
              name,
              avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(phone)}`,
              phone,
              role: opts?.role ?? 'customer',
              createdAt: new Date().toISOString(),
            };
            store.users.push(user);
            if (user.role === 'professional') {
              store.professionals.push({
                id: newId('pro'),
                userId: user.id,
                name: user.name,
                avatar: user.avatar,
                phone,
                skill: 'Electrician',
                rating: 0,
                reviewCount: 0,
                distance: 0,
                yearsOfExperience: 0,
                status: 'pending',
                location: 'Nairobi',
                bio: '',
                hourlyRate: 0,
                availability: 'Available Today',
                portfolioImages: [],
                servicesOffered: [],
                completedJobs: 0,
                createdAt: user.createdAt,
              });
            }
          }
          store.sessionUserId = user.id;
          return { user } satisfies Session;
        });
      },
      async getSession() {
        return run(() => {
          if (!store.sessionUserId) return null;
          const user = findUser(store.sessionUserId);
          return user ? { user } : null;
        });
      },
      async signOut() {
        return run(() => {
          store.sessionUserId = null;
        });
      },
    },

    professionals: {
      async search(params = {}) {
        return run(() => {
          let result = store.professionals.filter((p) => params.includeUnverified || isVerified(p));
          if (params.skill) result = result.filter((p) => p.skill === params.skill);
          if (params.minRating) result = result.filter((p) => p.rating >= params.minRating!);
          if (params.availability) {
            result = result.filter((p) => p.availability === params.availability);
          }
          if (params.query?.trim()) {
            const q = params.query.trim().toLowerCase();
            result = result.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.skill.toLowerCase().includes(q) ||
                p.location.toLowerCase().includes(q) ||
                p.bio.toLowerCase().includes(q) ||
                p.servicesOffered.some((s) => s.toLowerCase().includes(q))
            );
          }
          const sortBy = params.sortBy ?? 'distance';
          result.sort((a, b) =>
            sortBy === 'rating'
              ? b.rating - a.rating
              : sortBy === 'price'
                ? a.hourlyRate - b.hourlyRate
                : a.distance - b.distance
          );
          return result;
        });
      },
      async get(id) {
        return run(() => findProfessional(id) ?? null);
      },
      async getByUserId(userId) {
        return run(() => store.professionals.find((p) => p.userId === userId) ?? null);
      },
      async updateProfile(id, patch) {
        return run(() => {
          const pro = findProfessional(id);
          if (!pro) throw new ApiError('Professional not found', 'not_found');
          Object.assign(pro, patch);
          return pro;
        });
      },
      async setStatus(id, status: ProfessionalStatus) {
        return run(() => {
          const pro = findProfessional(id);
          if (!pro) throw new ApiError('Professional not found', 'not_found');
          pro.status = status;
          return pro;
        });
      },
    },

    bookings: {
      async listForCustomer(customerId) {
        return run(() =>
          store.bookings
            .filter((b) => b.customerId === customerId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      },
      async listForProfessional(professionalId) {
        return run(() =>
          store.bookings
            .filter((b) => b.professionalId === professionalId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      },
      async listAll() {
        return run(() => [...store.bookings]);
      },
      async get(id) {
        return run(() => store.bookings.find((b) => b.id === id) ?? null);
      },
      async create(input) {
        return run(() => {
          const pro = findProfessional(input.professionalId);
          if (!pro || !isVerified(pro)) throw new ApiError('Professional unavailable', 'not_found');
          if (!input.serviceType || !input.description.trim() || !input.location.trim()) {
            throw new ApiError('Please fill in all required fields', 'invalid');
          }
          const booking: Booking = {
            id: newId('bk'),
            professionalId: input.professionalId,
            customerId: input.customerId,
            serviceType: input.serviceType,
            description: input.description.trim(),
            location: input.location.trim(),
            status: 'pending',
            createdAt: new Date().toISOString(),
            scheduledDate: input.scheduledDate || undefined,
            // Real backend uploads to storage and stores URLs; the mock keeps only names.
            images: input.images?.map((f) => f.name),
          };
          store.bookings.unshift(booking);
          return booking;
        });
      },
      async setStatus(id, status, opts) {
        return run(() => {
          const booking = store.bookings.find((b) => b.id === id);
          if (!booking) throw new ApiError('Booking not found', 'not_found');
          if (!ALLOWED_TRANSITIONS[booking.status].includes(status)) {
            throw new ApiError(`Cannot move a ${booking.status} booking to ${status}`, 'conflict');
          }
          booking.status = status;
          if (opts?.price !== undefined) booking.price = opts.price;
          if (status === 'completed') {
            const pro = findProfessional(booking.professionalId);
            if (pro) pro.completedJobs += 1;
            if (booking.price === undefined) {
              const pro2 = findProfessional(booking.professionalId);
              booking.price = pro2 ? pro2.hourlyRate * 2 : undefined;
            }
          }
          return booking;
        });
      },
    },

    reviews: {
      async listForProfessional(professionalId) {
        return run(() =>
          store.reviews
            .filter((r) => r.professionalId === professionalId)
            .sort((a, b) => b.date.localeCompare(a.date))
        );
      },
      async create(input) {
        return run(() => {
          const booking = store.bookings.find((b) => b.id === input.bookingId);
          if (!booking) throw new ApiError('Booking not found', 'not_found');
          if (booking.customerId !== input.customerId) {
            throw new ApiError('You can only review your own bookings', 'forbidden');
          }
          if (booking.status !== 'completed') {
            throw new ApiError('You can review a job once it is completed', 'conflict');
          }
          if (booking.reviewed) throw new ApiError('Already reviewed', 'conflict');
          if (input.rating < 1 || input.rating > 5) {
            throw new ApiError('Rating must be between 1 and 5', 'invalid');
          }
          const user = findUser(input.customerId);
          const review: Review = {
            id: newId('rev'),
            professionalId: input.professionalId,
            bookingId: input.bookingId,
            customerId: input.customerId,
            customerName: user?.name ?? 'Customer',
            customerAvatar: user?.avatar ?? '',
            rating: input.rating,
            comment: input.comment.trim(),
            date: new Date().toISOString().slice(0, 10),
            serviceType: booking.serviceType,
          };
          store.reviews.unshift(review);
          booking.reviewed = true;
          recomputeRating(input.professionalId);
          return review;
        });
      },
    },

    saved: {
      async list(userId) {
        return run(() => {
          const ids = store.saved[userId] ?? [];
          return ids.map(findProfessional).filter((p): p is Professional => Boolean(p));
        });
      },
      async isSaved(userId, professionalId) {
        return run(() => (store.saved[userId] ?? []).includes(professionalId));
      },
      async toggle(userId, professionalId) {
        return run(() => {
          const ids = store.saved[userId] ?? [];
          const idx = ids.indexOf(professionalId);
          if (idx >= 0) ids.splice(idx, 1);
          else ids.push(professionalId);
          store.saved[userId] = ids;
          return idx < 0;
        });
      },
    },

    reports: {
      async list() {
        return run(() => [...store.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      async create(input) {
        return run(() => {
          const reporter = findUser(input.reporterId);
          const report: Report = {
            id: newId('rpt'),
            reporterId: input.reporterId,
            reporterName: reporter?.name ?? 'User',
            professionalId: input.professionalId,
            bookingId: input.bookingId,
            reason: input.reason,
            details: input.details.trim(),
            status: 'open',
            createdAt: new Date().toISOString(),
          };
          store.reports.unshift(report);
          return report;
        });
      },
      async resolve(id) {
        return run(() => {
          const report = store.reports.find((r) => r.id === id);
          if (!report) throw new ApiError('Report not found', 'not_found');
          report.status = 'resolved';
          return report;
        });
      },
    },

    admin: {
      async stats() {
        return run((): AdminStats => {
          const verified = store.professionals.filter(isVerified);
          const avg =
            verified.length === 0
              ? 0
              : Math.round((verified.reduce((s, p) => s + p.rating, 0) / verified.length) * 10) /
                10;
          return {
            totalProfessionals: store.professionals.length,
            pendingVerifications: store.professionals.filter((p) => p.status === 'pending').length,
            totalBookings: store.bookings.length,
            completedBookings: store.bookings.filter((b) => b.status === 'completed').length,
            openReports: store.reports.filter((r) => r.status === 'open').length,
            averageRating: avg,
          };
        });
      },
    },
  };

  return api;
}

export { ACTIVE_BOOKING_STATUSES };
