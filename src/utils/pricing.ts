import type { HoodieSize, HoodieType, OrderFormInput, OrderRecord, PaymentStatus } from '../types/order';

export const INITIAL_OWNER_EMAIL = 'mahisarkar871@gmail.com';

export const UNIT_PRICES: Record<HoodieType, number> = {
  NON_ZIPPER: 670,
  ZIPPER: 720,
};

export const HOODIE_LABELS: Record<HoodieType, string> = {
  NON_ZIPPER: 'Non-Zipper Hoodie',
  ZIPPER: 'Zipper Hoodie',
};

export const HOODIE_SIZES: HoodieSize[] = ['M', 'L', 'XL', 'XXL'];

export const COLLEGE_GROUPS = ['Science', 'Business Studies', 'Humanities'] as const;

export function getUnitPrice(hoodieType: HoodieType): number {
  return UNIT_PRICES[hoodieType];
}

export function calculateOrderTotal(hoodieType: HoodieType, quantity: number): number {
  const validQty = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
  return validQty * getUnitPrice(hoodieType);
}

export function formatSerialNumber(serial: number): string {
  return `UD27-${String(serial).padStart(3, '0')}`;
}

export function formatCurrency(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function maskPhoneNumber(rawPhone: string): string {
  const clean = rawPhone.replace(/\s+/g, '');
  if (clean.length <= 4) {
    return '••••';
  }
  if (clean.length <= 7) {
    return `${clean.slice(0, 2)}•••${clean.slice(-2)}`;
  }
  const visibleStart = clean.slice(0, 3);
  const visibleEnd = clean.slice(-3);
  const hiddenCount = Math.max(4, clean.length - 6);
  return `${visibleStart}${'•'.repeat(hiddenCount)}${visibleEnd}`;
}

export function validateOrderInput(input: OrderFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.studentName.trim();
  const roll = input.collegeRoll.trim();
  const mobile = input.mobileNumber.trim();
  const group = input.group.trim();

  if (!name) {
    errors.studentName = 'Student name is required.';
  } else if (name.length > 100) {
    errors.studentName = 'Student name must be 100 characters or fewer.';
  }

  if (!roll) {
    errors.collegeRoll = 'College roll is required.';
  } else if (roll.length > 40) {
    errors.collegeRoll = 'College roll must be 40 characters or fewer.';
  }

  if (!mobile) {
    errors.mobileNumber = 'Mobile number is required.';
  } else if (!/^[0-9+\-\s]{6,20}$/.test(mobile)) {
    errors.mobileNumber = 'Enter a valid mobile number (6–20 digits, +, -, or spaces).';
  }

  if (group.length > 40) {
    errors.group = 'Group must be 40 characters or fewer.';
  }

  if (!['NON_ZIPPER', 'ZIPPER'].includes(input.hoodieType)) {
    errors.hoodieType = 'Select a valid hoodie type.';
  }

  if (!['M', 'L', 'XL', 'XXL'].includes(input.size)) {
    errors.size = 'Select a valid size (M, L, XL, or XXL).';
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 50) {
    errors.quantity = 'Quantity must be a whole number between 1 and 50.';
  }

  if (!(['PAID', 'PENDING'] as PaymentStatus[]).includes(input.paymentStatus)) {
    errors.paymentStatus = 'Select a valid payment status.';
  }

  return errors;
}

export function toJsDate(value: unknown): Date {
  if (!value) return new Date(0);
  if (value instanceof Date) return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return new Date(String(value));
}

export function formatOrderDate(value: unknown): string {
  const date = toJsDate(value);
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function computeDashboardStats(orders: OrderRecord[]) {
  const sizeDistribution: Record<HoodieSize, { orders: number; hoodies: number }> = {
    M: { orders: 0, hoodies: 0 },
    L: { orders: 0, hoodies: 0 },
    XL: { orders: 0, hoodies: 0 },
    XXL: { orders: 0, hoodies: 0 },
  };

  let totalOrders = 0;
  let totalHoodies = 0;
  let zipperOrders = 0;
  let zipperHoodies = 0;
  let nonZipperOrders = 0;
  let nonZipperHoodies = 0;
  let totalPaidOrders = 0;
  let totalPendingOrders = 0;
  let totalCollection = 0;
  let pendingAmount = 0;

  for (const order of orders) {
    totalOrders += 1;
    totalHoodies += order.quantity;

    if (order.hoodieType === 'ZIPPER') {
      zipperOrders += 1;
      zipperHoodies += order.quantity;
    } else {
      nonZipperOrders += 1;
      nonZipperHoodies += order.quantity;
    }

    if (order.paymentStatus === 'PAID') {
      totalPaidOrders += 1;
      totalCollection += order.totalPrice;
    } else {
      totalPendingOrders += 1;
      pendingAmount += order.totalPrice;
    }

    if (sizeDistribution[order.size]) {
      sizeDistribution[order.size].orders += 1;
      sizeDistribution[order.size].hoodies += order.quantity;
    }
  }

  return {
    totalOrders,
    totalHoodies,
    zipperOrders,
    zipperHoodies,
    nonZipperOrders,
    nonZipperHoodies,
    totalPaidOrders,
    totalPendingOrders,
    totalCollection,
    pendingAmount,
    sizeDistribution,
  };
}
