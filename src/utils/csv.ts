import type { OrderRecord } from '../types/order';
import { formatOrderDate, formatSerialNumber, HOODIE_LABELS } from './pricing';

function sanitizeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const trimmed = str.trimStart();
  const formulaSafe = /^[=+\-@\t\r]/.test(trimmed) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function buildOrdersCsv(orders: OrderRecord[], includePrivateMobile: boolean): string {
  const headers = [
    'Serial Number',
    'Student Name',
    'College Roll',
    'Group',
    'Mobile Number',
    'Hoodie Type',
    'Size',
    'Quantity',
    'Unit Price (BDT)',
    'Total Price (BDT)',
    'Payment Status',
    'Order Date',
  ];

  const rows = orders.map((order) => [
    formatSerialNumber(order.serialNumber),
    order.studentName,
    order.collegeRoll,
    order.group || '-',
    includePrivateMobile ? (order.mobileNumber || order.maskedMobileNumber) : order.maskedMobileNumber,
    HOODIE_LABELS[order.hoodieType],
    order.size,
    order.quantity,
    order.unitPrice,
    order.totalPrice,
    order.paymentStatus,
    formatOrderDate(order.orderDate),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(sanitizeCsvCell).join(','))
    .join('\r\n');
}

export function downloadOrdersCsv(orders: OrderRecord[], filename: string, includePrivateMobile: boolean): void {
  const csvContent = buildOrdersCsv(orders, includePrivateMobile);
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
