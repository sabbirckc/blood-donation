export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string | null;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donorName: string;
  donorEmail: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface FundingRecord {
  id: string;
  donorName: string;
  donorEmail: string;
  donorAvatar: string;
  amount: number;
  currency: string;
  transactionId: string;
  fundedAt: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
  statusCounts: Record<DonationStatus, number>;
}

export interface ChartBucket {
  label: string;
  requests: number;
  completed: number;
}

export interface ChartStats {
  daily: ChartBucket[];
  weekly: ChartBucket[];
  monthly: ChartBucket[];
}
