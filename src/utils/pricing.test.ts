import { describe, expect, it } from 'vitest';
import type { OrderRecord } from '../types/order';
import {
  calculateOrderTotal,
  computeDashboardStats,
  formatSerialNumber,
  getUnitPrice,
  maskPhoneNumber,
  validateOrderInput,
} from './pricing';

describe('UDDIPTO 27 Pricing & Validation Utilities', () => {
  it('enforces exact unit prices for Non-Zipper (670) and Zipper (720)', () => {
    expect(getUnitPrice('NON_ZIPPER')).toBe(670);
    expect(getUnitPrice('ZIPPER')).toBe(720);
    expect(calculateOrderTotal('NON_ZIPPER', 3)).toBe(2010);
    expect(calculateOrderTotal('ZIPPER', 2)).toBe(1440);
    expect(calculateOrderTotal('ZIPPER', 0)).toBe(0);
    expect(calculateOrderTotal('ZIPPER', -4)).toBe(0);
  });

  it('masks mobile numbers cleanly without exposing full digits', () => {
    const masked = maskPhoneNumber('01712345678');
    expect(masked).toBe('017•••••678');
    expect(masked).not.toContain('12345');
    expect(maskPhoneNumber('1234')).toBe('••••');
  });

  it('formats sequential serial numbers consistently', () => {
    expect(formatSerialNumber(1)).toBe('UD27-001');
    expect(formatSerialNumber(42)).toBe('UD27-042');
    expect(formatSerialNumber(120)).toBe('UD27-120');
  });

  it('rejects invalid order inputs and accepts valid submissions', () => {
    const invalid = validateOrderInput({
      studentName: '',
      collegeRoll: '',
      mobileNumber: '12',
      group: 'Science',
      hoodieType: 'NON_ZIPPER',
      size: 'L',
      quantity: 0,
      paymentStatus: 'PENDING',
    });
    expect(invalid.studentName).toBeDefined();
    expect(invalid.collegeRoll).toBeDefined();
    expect(invalid.mobileNumber).toBeDefined();
    expect(invalid.quantity).toBeDefined();

    const valid = validateOrderInput({
      studentName: 'Tanvir Ahmed',
      collegeRoll: '270112',
      mobileNumber: '01712345678',
      group: 'Science',
      hoodieType: 'ZIPPER',
      size: 'XL',
      quantity: 2,
      paymentStatus: 'PAID',
    });
    expect(Object.keys(valid)).toHaveLength(0);
  });

  it('computes dashboard collection using PAID orders only', () => {
    const sampleOrders: OrderRecord[] = [
      {
        orderId: 'o1',
        serialNumber: 1,
        studentName: 'Student A',
        collegeRoll: '101',
        group: 'Science',
        hoodieType: 'NON_ZIPPER',
        size: 'M',
        quantity: 2,
        unitPrice: 670,
        totalPrice: 1340,
        paymentStatus: 'PAID',
        maskedMobileNumber: '017•••••111',
        orderDate: new Date(),
        updatedAt: new Date(),
        createdBy: 'admin1',
      },
      {
        orderId: 'o2',
        serialNumber: 2,
        studentName: 'Student B',
        collegeRoll: '102',
        group: 'Science',
        hoodieType: 'ZIPPER',
        size: 'XL',
        quantity: 1,
        unitPrice: 720,
        totalPrice: 720,
        paymentStatus: 'PENDING',
        maskedMobileNumber: '018•••••222',
        orderDate: new Date(),
        updatedAt: new Date(),
        createdBy: 'admin1',
      },
    ];

    const stats = computeDashboardStats(sampleOrders);
    expect(stats.totalOrders).toBe(2);
    expect(stats.totalHoodies).toBe(3);
    expect(stats.nonZipperOrders).toBe(1);
    expect(stats.zipperOrders).toBe(1);
    expect(stats.totalPaidOrders).toBe(1);
    expect(stats.totalPendingOrders).toBe(1);
    expect(stats.totalCollection).toBe(1340);
    expect(stats.pendingAmount).toBe(720);
    expect(stats.sizeDistribution.M.hoodies).toBe(2);
    expect(stats.sizeDistribution.XL.hoodies).toBe(1);
  });
});
