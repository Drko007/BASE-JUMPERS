export interface Professional {
  id: string;
  name: string;
  avatar: string;
  skill: 'Electrician' | 'Plumber' | 'Cleaner';
  rating: number;
  reviewCount: number;
  distance: number;
  yearsOfExperience: number;
  verified: boolean;
  location: string;
  bio: string;
  hourlyRate: number;
  availability: 'Available Now' | 'Available Today' | 'Available Tomorrow' | 'Busy';
  portfolioImages: string[];
  servicesOffered: string[];
  completedJobs: number;
}

export interface Review {
  id: string;
  professionalId: string;
  customerName: string;
  customerAvatar: string;
  rating: number;
  comment: string;
  date: string;
  serviceType: string;
}

export interface Booking {
  id: string;
  professionalId: string;
  customerId: string;
  serviceType: string;
  description: string;
  location: string;
  status: 'pending' | 'accepted' | 'in-progress' | 'completed' | 'cancelled';
  images?: string[];
  date: string;
  scheduledDate?: string;
  price?: number;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
  role: 'customer' | 'professional' | 'admin';
}
