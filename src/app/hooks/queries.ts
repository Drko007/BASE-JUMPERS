/**
 * React Query bindings over the Api contract. Components never import `api`
 * directly; they use these hooks so caching and invalidation stay consistent.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BookingStatus,
  CreateBookingInput,
  CreateReportInput,
  CreateReviewInput,
  ProfessionalProfilePatch,
  ProfessionalSearchParams,
  ProfessionalStatus,
} from '../data/types';
import { api } from '../services';

export const keys = {
  professionals: (params: ProfessionalSearchParams = {}) => ['professionals', params] as const,
  professional: (id: string | undefined) => ['professional', id] as const,
  professionalByUser: (userId: string | undefined) => ['professional-by-user', userId] as const,
  reviews: (professionalId: string | undefined) => ['reviews', professionalId] as const,
  customerBookings: (customerId: string | undefined) =>
    ['bookings', 'customer', customerId] as const,
  proBookings: (professionalId: string | undefined) => ['bookings', 'pro', professionalId] as const,
  allBookings: ['bookings', 'all'] as const,
  saved: (userId: string | undefined) => ['saved', userId] as const,
  isSaved: (userId: string | undefined, professionalId: string | undefined) =>
    ['saved', userId, professionalId] as const,
  reports: ['reports'] as const,
  adminStats: ['admin-stats'] as const,
};

export function useProfessionals(params: ProfessionalSearchParams = {}) {
  return useQuery({
    queryKey: keys.professionals(params),
    queryFn: () => api.professionals.search(params),
  });
}

export function useProfessional(id: string | undefined) {
  return useQuery({
    queryKey: keys.professional(id),
    queryFn: () => api.professionals.get(id!),
    enabled: Boolean(id),
  });
}

export function useMyProfessionalProfile(userId: string | undefined) {
  return useQuery({
    queryKey: keys.professionalByUser(userId),
    queryFn: () => api.professionals.getByUserId(userId!),
    enabled: Boolean(userId),
  });
}

export function useReviews(professionalId: string | undefined) {
  return useQuery({
    queryKey: keys.reviews(professionalId),
    queryFn: () => api.reviews.listForProfessional(professionalId!),
    enabled: Boolean(professionalId),
  });
}

export function useCustomerBookings(customerId: string | undefined) {
  return useQuery({
    queryKey: keys.customerBookings(customerId),
    queryFn: () => api.bookings.listForCustomer(customerId!),
    enabled: Boolean(customerId),
  });
}

export function useProfessionalBookings(professionalId: string | undefined) {
  return useQuery({
    queryKey: keys.proBookings(professionalId),
    queryFn: () => api.bookings.listForProfessional(professionalId!),
    enabled: Boolean(professionalId),
  });
}

export function useSavedProfessionals(userId: string | undefined) {
  return useQuery({
    queryKey: keys.saved(userId),
    queryFn: () => api.saved.list(userId!),
    enabled: Boolean(userId),
  });
}

export function useIsSaved(userId: string | undefined, professionalId: string | undefined) {
  return useQuery({
    queryKey: keys.isSaved(userId, professionalId),
    queryFn: () => api.saved.isSaved(userId!, professionalId!),
    enabled: Boolean(userId && professionalId),
  });
}

export function useReports() {
  return useQuery({ queryKey: keys.reports, queryFn: () => api.reports.list() });
}

export function useAdminStats() {
  return useQuery({ queryKey: keys.adminStats, queryFn: () => api.admin.stats() });
}

/* ---- Mutations ---- */

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookingInput) => api.bookings.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useSetBookingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; status: BookingStatus; price?: number }) =>
      api.bookings.setStatus(vars.id, vars.status, { price: vars.price }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['professional'] });
      qc.invalidateQueries({ queryKey: keys.adminStats });
    },
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReviewInput) => api.reviews.create(input),
    onSuccess: (_r, input) => {
      qc.invalidateQueries({ queryKey: keys.reviews(input.professionalId) });
      qc.invalidateQueries({ queryKey: ['professional'] });
      qc.invalidateQueries({ queryKey: ['professionals'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { userId: string; professionalId: string }) =>
      api.saved.toggle(vars.userId, vars.professionalId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saved'] }),
  });
}

export function useUpdateProfessionalProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; patch: ProfessionalProfilePatch }) =>
      api.professionals.updateProfile(vars.id, vars.patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['professional'] });
      qc.invalidateQueries({ queryKey: ['professional-by-user'] });
      qc.invalidateQueries({ queryKey: ['professionals'] });
    },
  });
}

export function useSetProfessionalStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; status: ProfessionalStatus }) =>
      api.professionals.setStatus(vars.id, vars.status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['professional'] });
      qc.invalidateQueries({ queryKey: ['professionals'] });
      qc.invalidateQueries({ queryKey: keys.adminStats });
    },
  });
}

export function useCreateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReportInput) => api.reports.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.reports });
      qc.invalidateQueries({ queryKey: keys.adminStats });
    },
  });
}

export function useResolveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.reports.resolve(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.reports });
      qc.invalidateQueries({ queryKey: keys.adminStats });
    },
  });
}
