import { beforeEach, describe, expect, it } from 'vitest';
import { createMockApi } from './mockApi';
import { ApiError } from './api';

const makeApi = () => createMockApi({ latency: 0, storage: null });

describe('mock auth', () => {
  it('signs in an existing user with the demo OTP', async () => {
    const api = makeApi();
    const { devCode } = await api.auth.requestOtp('0712000001');
    const session = await api.auth.verifyOtp('0712000001', devCode!);
    expect(session.user.name).toBe('Sarah Njeri');
    expect((await api.auth.getSession())?.user.id).toBe(session.user.id);
    await api.auth.signOut();
    expect(await api.auth.getSession()).toBeNull();
  });

  it('rejects a wrong code and invalid phone numbers', async () => {
    const api = makeApi();
    await api.auth.requestOtp('0712000001');
    await expect(api.auth.verifyOtp('0712000001', '000000')).rejects.toBeInstanceOf(ApiError);
    await expect(api.auth.requestOtp('12345')).rejects.toBeInstanceOf(ApiError);
  });

  it('creates a pending professional profile on professional sign-up', async () => {
    const api = makeApi();
    const { devCode } = await api.auth.requestOtp('0799999999');
    const session = await api.auth.verifyOtp('0799999999', devCode!, {
      name: 'New Fundi',
      role: 'professional',
    });
    const pro = await api.professionals.getByUserId(session.user.id);
    expect(pro?.status).toBe('pending');
    // Pending pros never show up in public search.
    const results = await api.professionals.search({ query: 'New Fundi' });
    expect(results).toHaveLength(0);
  });
});

describe('professional search', () => {
  it('filters by text, skill and rating and hides unverified', async () => {
    const api = makeApi();
    const all = await api.professionals.search();
    expect(all.every((p) => p.status === 'verified')).toBe(true);
    const plumbers = await api.professionals.search({ skill: 'Plumber' });
    expect(plumbers.map((p) => p.name).sort()).toEqual(['David Omondi', 'James Otieno']);
    const karen = await api.professionals.search({ query: 'karen' });
    expect(karen.map((p) => p.name)).toEqual(['David Omondi']);
    const top = await api.professionals.search({ minRating: 4.9, sortBy: 'price' });
    expect(top.map((p) => p.hourlyRate)).toEqual([900, 1500]);
  });
});

describe('booking lifecycle', () => {
  let api: ReturnType<typeof makeApi>;
  beforeEach(() => {
    api = makeApi();
  });

  it('creates a pending booking and walks it to completed', async () => {
    const booking = await api.bookings.create({
      professionalId: '1',
      customerId: 'user-customer-1',
      serviceType: 'Wiring repairs',
      description: 'Tripping breaker',
      location: 'Kilimani',
    });
    expect(booking.status).toBe('pending');
    await api.bookings.setStatus(booking.id, 'accepted');
    const done = await api.bookings.setStatus(booking.id, 'completed', { price: 3000 });
    expect(done.status).toBe('completed');
    expect(done.price).toBe(3000);
    const pro = await api.professionals.get('1');
    expect(pro?.completedJobs).toBe(343);
  });

  it('rejects illegal transitions and bookings to unverified pros', async () => {
    await expect(api.bookings.setStatus('2', 'accepted')).rejects.toBeInstanceOf(ApiError);
    await expect(
      api.bookings.create({
        professionalId: '7',
        customerId: 'user-customer-1',
        serviceType: 'x',
        description: 'x',
        location: 'x',
      })
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('allows one review per completed booking and updates the rating', async () => {
    const review = await api.reviews.create({
      bookingId: '2',
      professionalId: '2',
      customerId: 'user-customer-1',
      rating: 3,
      comment: 'Fine',
    });
    expect(review.serviceType).toBe('Deep cleaning');
    const pro = await api.professionals.get('2');
    expect(pro?.reviewCount).toBe(3);
    expect(pro?.rating).toBeCloseTo(4.3, 1);
    await expect(
      api.reviews.create({
        bookingId: '2',
        professionalId: '2',
        customerId: 'user-customer-1',
        rating: 5,
        comment: 'Again',
      })
    ).rejects.toBeInstanceOf(ApiError);
  });
});

describe('saved professionals and admin', () => {
  it('toggles saved state', async () => {
    const api = makeApi();
    expect((await api.saved.list('user-customer-1')).map((p) => p.id)).toEqual(['1', '2']);
    expect(await api.saved.toggle('user-customer-1', '1')).toBe(false);
    expect(await api.saved.toggle('user-customer-1', '3')).toBe(true);
    expect((await api.saved.list('user-customer-1')).map((p) => p.id)).toEqual(['2', '3']);
  });

  it('verifies a pending professional and resolves reports', async () => {
    const api = makeApi();
    expect((await api.admin.stats()).pendingVerifications).toBe(1);
    await api.professionals.setStatus('7', 'verified');
    expect((await api.admin.stats()).pendingVerifications).toBe(0);
    expect((await api.professionals.search({ query: 'solar' })).map((p) => p.id)).toEqual(['7']);
    const [report] = await api.reports.list();
    await api.reports.resolve(report.id);
    expect((await api.admin.stats()).openReports).toBe(0);
  });
});
