import type { Timestamp } from 'firebase/firestore';

export type HoodieType = 'NON_ZIPPER' | 'ZIPPER';
export type HoodieSize = 'M' | 'L' | 'XL' | 'XXL';
export type PaymentStatus = 'PAID' | 'PENDING';
export type AdminRole = 'owner' | 'admin';

export type ActivityAction =
  | 'CREATE_ORDER'
  | 'UPDATE_ORDER'
  | 'UPDATE_PAYMENT'
  | 'DELETE_ORDER'
  | 'UPDATE_MEDIA';

export type SiteAssetId =
  | 'brandLogo'
  | 'nonZipperFront'
  | 'nonZipperBack'
  | 'zipperFront'
  | 'zipperBack';

export interface SiteAssetRecord {
  assetId: SiteAssetId;
  imageUrl: string;
  updatedAt: Timestamp | Date;
  updatedBy: string;
}

export interface PublicOrder {
  orderId: string;
  serialNumber: number;
  studentName: string;
  collegeRoll: string;
  group: string;
  hoodieType: HoodieType;
  size: HoodieSize;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  paymentStatus: PaymentStatus;
  maskedMobileNumber: string;
  orderDate: Timestamp | Date;
  updatedAt: Timestamp | Date;
  createdBy: string;
}

export interface PrivateOrder {
  orderId: string;
  mobileNumber: string;
  updatedAt: Timestamp | Date;
}

export interface OrderRecord extends PublicOrder {
  mobileNumber?: string;
}

export interface OrderFormInput {
  studentName: string;
  collegeRoll: string;
  mobileNumber: string;
  group: string;
  hoodieType: HoodieType;
  size: HoodieSize;
  quantity: number;
  paymentStatus: PaymentStatus;
}

export interface AdminUser {
  uid: string;
  email: string;
  role: AdminRole;
  displayName?: string;
  createdAt: Timestamp | Date;
  createdBy: string;
}

export interface ActivityLogEntry {
  logId: string;
  adminUid: string;
  adminEmail: string;
  action: ActivityAction;
  orderId: string;
  summary: string;
  timestamp: Timestamp | Date;
}

export interface DashboardStats {
  totalOrders: number;
  totalHoodies: number;
  zipperOrders: number;
  zipperHoodies: number;
  nonZipperOrders: number;
  nonZipperHoodies: number;
  totalPaidOrders: number;
  totalPendingOrders: number;
  totalCollection: number;
  pendingAmount: number;
  sizeDistribution: Record<HoodieSize, { orders: number; hoodies: number }>;
}

export type AppRoute =
  | 'dashboard'
  | 'showcase'
  | 'non-zipper'
  | 'zipper'
  | 'activity'
  | 'admins';
