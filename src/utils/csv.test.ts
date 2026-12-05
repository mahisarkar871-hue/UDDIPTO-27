import { describe, expect, it } from 'vitest';
import type { OrderRecord } from '../types/order';
import { buildOrdersCsv } from './csv';

describe('UDDIPTO 27 CSV Export Security', () => {
  const sampleOrder: OrderRecord = {
    orderId: 'ord_1',
    serialNumber: 5,
    studentName: '=CMD("evil")',
    collegeRoll: '270005',
    group: 'Science',
    hoodieType: 'ZIPPER',
    size: 'L',
    quantity: 1,
    unitPrice: 720,
    totalPrice: 720,
    paymentStatus: 'PAID',
    maskedMobileNumber: '017•••••999',
    mobileNumber: '01711111999',
    orderDate: new Date('2026-12-01T10:00:00Z'),
    updatedAt: new Date('2026-12-01T10:00:00Z'),
    createdBy: 'owner',
  };

  it('excludes private mobile numbers when exporting in Guest mode', () => {
    const csv = buildOrdersCsv([sampleOrder], false);
    expect(csv).toContain('017•••••999');
    expect(csv).not.toContain('01711111999');
  });

  it('includes private mobile numbers when exporting in Admin mode', () => {
    const csv = buildOrdersCsv([sampleOrder], true);
    expect(csv).toContain('01711111999');
  });

  it('neutralizes CSV spreadsheet formula injection payloads', () => {
    const csv = buildOrdersCsv([sampleOrder], false);
    expect(csv).toContain(`"'=CMD(""evil"")"`);
  });
});
