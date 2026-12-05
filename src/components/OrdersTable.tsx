import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Lock,
  Plus,
  Printer,
  Search,
  Shirt,
  Trash2,
} from 'lucide-react';
import type {
  HoodieSize,
  HoodieType,
  OrderRecord,
  PaymentStatus,
} from '../types/order';
import { downloadOrdersCsv } from '../utils/csv';
import {
  formatCurrency,
  formatOrderDate,
  formatSerialNumber,
  HOODIE_LABELS,
  HOODIE_SIZES,
  toJsDate,
} from '../utils/pricing';

interface OrdersTableProps {
  title: string;
  subtitle: string;
  hoodieType: HoodieType;
  orders: OrderRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddOrder?: () => void;
  onEditOrder?: (order: OrderRecord) => void;
  onDeleteOrder?: (order: OrderRecord) => void;
  onTogglePayment?: (order: OrderRecord) => void;
}

type SortField = 'serial' | 'date';
type SortDir = 'desc' | 'asc';

const PAGE_SIZE = 12;

export function OrdersTable({
  title,
  subtitle,
  hoodieType,
  orders,
  loading,
  isAdmin,
  onAddOrder,
  onEditOrder,
  onDeleteOrder,
  onTogglePayment,
}: OrdersTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState<'ALL' | HoodieSize>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [sortField, setSortField] = useState<SortField>('serial');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const sectionOrders = useMemo(
    () => orders.filter((order) => order.hoodieType === hoodieType),
    [orders, hoodieType]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sectionOrders.filter((order) => {
      if (sizeFilter !== 'ALL' && order.size !== sizeFilter) return false;
      if (paymentFilter !== 'ALL' && order.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        order.studentName.toLowerCase().includes(q) ||
        order.collegeRoll.toLowerCase().includes(q) ||
        formatSerialNumber(order.serialNumber).toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortField === 'serial') {
        return sortDir === 'asc'
          ? a.serialNumber - b.serialNumber
          : b.serialNumber - a.serialNumber;
      }
      const dateA = toJsDate(a.orderDate).getTime();
      const dateB = toJsDate(b.orderDate).getTime();
      return sortDir === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [sectionOrders, searchQuery, sizeFilter, paymentFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, safePage]);

  const sectionSummary = useMemo(() => {
    let hoodies = 0;
    let paidRevenue = 0;
    let paidCount = 0;
    for (const o of filteredOrders) {
      hoodies += o.quantity;
      if (o.paymentStatus === 'PAID') {
        paidCount += 1;
        paidRevenue += o.totalPrice;
      }
    }
    return {
      ordersCount: filteredOrders.length,
      hoodies,
      paidCount,
      paidRevenue,
    };
  }, [filteredOrders]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    const slug = hoodieType === 'NON_ZIPPER' ? 'non-zipper' : 'zipper';
    const stamp = new Date().toISOString().slice(0, 10);
    downloadOrdersCsv(filteredOrders, `uddipto27-${slug}-orders-${stamp}.csv`, isAdmin);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4E8D0]">
            {title}
          </h1>
          <p className="text-sm text-[#A0A0A0] mt-1">{subtitle}</p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/30 bg-[#0E121B] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#C9A45C]" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={filteredOrders.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/30 bg-[#0E121B] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5 text-[#C9A45C]" />
            Print List
          </button>

          {isAdmin && onAddOrder && (
            <button
              type="button"
              onClick={onAddOrder}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A45C] px-4 py-2 text-xs font-semibold text-[#08090C] hover:bg-[#d7b46d] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add {hoodieType === 'NON_ZIPPER' ? 'Non-Zipper' : 'Zipper'} Order
            </button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#C9A45C]/20 bg-[#0D111A] px-4 py-3">
          <div className="text-xs text-[#A0A0A0]">Matching Orders</div>
          <div className="mt-1 text-xl font-semibold text-[#F4E8D0] tabular-nums">
            {sectionSummary.ordersCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#C9A45C]/20 bg-[#0D111A] px-4 py-3">
          <div className="text-xs text-[#A0A0A0]">Total Hoodies</div>
          <div className="mt-1 text-xl font-semibold text-[#F4E8D0] tabular-nums">
            {sectionSummary.hoodies}
          </div>
        </div>
        <div className="rounded-xl border border-[#C9A45C]/20 bg-[#0D111A] px-4 py-3">
          <div className="text-xs text-[#A0A0A0]">Paid Orders</div>
          <div className="mt-1 text-xl font-semibold text-emerald-300 tabular-nums">
            {sectionSummary.paidCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#C9A45C]/20 bg-[#0D111A] px-4 py-3">
          <div className="text-xs text-[#A0A0A0]">Paid Collection</div>
          <div className="mt-1 text-xl font-semibold text-[#C9A45C] tabular-nums">
            {formatCurrency(sectionSummary.paidRevenue)}
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="no-print rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#A0A0A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by student name, college roll, or serial (e.g. UD27-001)..."
              aria-label="Search orders by student name or college roll"
              className="w-full rounded-xl border border-[#C9A45C]/20 bg-[#08090C] pl-10 pr-4 py-2.5 text-sm text-[#F4E8D0] placeholder-[#A0A0A0]/60 focus:border-[#C9A45C] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-[#C9A45C]/20 bg-[#08090C] p-1">
              {(['ALL', ...HOODIE_SIZES] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setSizeFilter(sz);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sizeFilter === sz
                      ? 'bg-[#101D39] text-[#C9A45C]'
                      : 'text-[#A0A0A0] hover:text-[#F4E8D0]'
                  }`}
                >
                  {sz === 'ALL' ? 'All Sizes' : sz}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[#C9A45C]/20 bg-[#08090C] p-1">
              {(['ALL', 'PAID', 'PENDING'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setPaymentFilter(st);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    paymentFilter === st
                      ? 'bg-[#101D39] text-[#C9A45C]'
                      : 'text-[#A0A0A0] hover:text-[#F4E8D0]'
                  }`}
                >
                  {st === 'ALL' ? 'All Status' : st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleSortChange('serial')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sortField === 'serial'
                  ? 'border-[#C9A45C]/60 bg-[#101D39] text-[#C9A45C]'
                  : 'border-[#C9A45C]/20 bg-[#08090C] text-[#A0A0A0] hover:text-[#F4E8D0]'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              Serial ({sortField === 'serial' ? sortDir.toUpperCase() : 'DESC'})
            </button>

            <button
              type="button"
              onClick={() => handleSortChange('date')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                sortField === 'date'
                  ? 'border-[#C9A45C]/60 bg-[#101D39] text-[#C9A45C]'
                  : 'border-[#C9A45C]/20 bg-[#08090C] text-[#A0A0A0] hover:text-[#F4E8D0]'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              Date ({sortField === 'date' ? sortDir.toUpperCase() : 'DESC'})
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 rounded-lg bg-white/5 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredOrders.length === 0 && (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] py-16 px-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#101D39]/60 text-[#C9A45C]">
            <Shirt className="h-7 w-7" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-[#F4E8D0]">
            {sectionOrders.length === 0
              ? `No ${HOODIE_LABELS[hoodieType]} orders yet`
              : 'No orders match your current filters'}
          </h3>
          <p className="text-sm text-[#A0A0A0] max-w-md mx-auto mt-2">
            {sectionOrders.length === 0
              ? 'Orders submitted by authorized administrators will appear here immediately in real time.'
              : 'Try clearing your search query or adjusting the size and payment status filters.'}
          </p>
          {isAdmin && sectionOrders.length === 0 && onAddOrder && (
            <button
              type="button"
              onClick={onAddOrder}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C9A45C] px-4 py-2.5 text-xs font-semibold text-[#08090C] hover:bg-[#d7b46d] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create First Order
            </button>
          )}
        </div>
      )}

      {/* Desktop Data Table */}
      {!loading && filteredOrders.length > 0 && (
        <>
          <div className="hidden md:block rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] overflow-hidden print-only-full">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#C9A45C]/20 bg-[#101D39]/50 text-[11px] font-semibold uppercase tracking-wider text-[#C9A45C]">
                    <th className="py-3.5 px-4 whitespace-nowrap">Serial</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Student</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Roll</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Group</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">
                      Mobile {!isAdmin && <Lock className="inline h-3 w-3 ml-1 opacity-70" />}
                    </th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Size</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Qty</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Unit</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Total</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Payment</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                    {isAdmin && (
                      <th className="no-print py-3.5 px-4 whitespace-nowrap text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A45C]/10 text-sm">
                  {paginatedOrders.map((order) => (
                    <tr
                      key={order.orderId}
                      className="hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#C9A45C] tabular-nums whitespace-nowrap">
                        {formatSerialNumber(order.serialNumber)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#F4E8D0] whitespace-nowrap">
                        {order.studentName}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#F4E8D0]/85 tabular-nums whitespace-nowrap">
                        {order.collegeRoll}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#A0A0A0] whitespace-nowrap">
                        {order.group || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#F4E8D0]/80 tabular-nums whitespace-nowrap">
                        {isAdmin
                          ? order.mobileNumber || order.maskedMobileNumber
                          : order.maskedMobileNumber}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#F4E8D0] whitespace-nowrap">
                        {order.size}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-right text-[#F4E8D0] tabular-nums whitespace-nowrap">
                        {order.quantity}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-right text-[#A0A0A0] tabular-nums whitespace-nowrap">
                        {formatCurrency(order.unitPrice)}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-right text-[#F4E8D0] tabular-nums whitespace-nowrap">
                        {formatCurrency(order.totalPrice)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isAdmin && onTogglePayment ? (
                          <button
                            type="button"
                            onClick={() => onTogglePayment(order)}
                            title="Click to toggle payment status"
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                              order.paymentStatus === 'PAID'
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                : 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                            }`}
                          >
                            {order.paymentStatus}
                          </button>
                        ) : (
                          <span
                            className={`inline-block rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                              order.paymentStatus === 'PAID'
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#A0A0A0] tabular-nums whitespace-nowrap">
                        {formatOrderDate(order.orderDate)}
                      </td>
                      {isAdmin && (
                        <td className="no-print py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {onEditOrder && (
                              <button
                                type="button"
                                onClick={() => onEditOrder(order)}
                                aria-label={`Edit order ${formatSerialNumber(order.serialNumber)}`}
                                className="p-1.5 rounded-lg border border-[#C9A45C]/20 text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {onDeleteOrder && (
                              <button
                                type="button"
                                onClick={() => onDeleteOrder(order)}
                                aria-label={`Delete order ${formatSerialNumber(order.serialNumber)}`}
                                className="p-1.5 rounded-lg border border-rose-500/25 text-rose-300 hover:border-rose-400 hover:bg-rose-500/10 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="md:hidden space-y-3">
            {paginatedOrders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#C9A45C] tabular-nums">
                      {formatSerialNumber(order.serialNumber)} · {formatOrderDate(order.orderDate)}
                    </div>
                    <h3 className="text-base font-semibold text-[#F4E8D0] mt-0.5">
                      {order.studentName}
                    </h3>
                    <p className="text-xs text-[#A0A0A0]">
                      Roll {order.collegeRoll} · {order.group || 'General'}
                    </p>
                  </div>
                  {isAdmin && onTogglePayment ? (
                    <button
                      type="button"
                      onClick={() => onTogglePayment(order)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                        order.paymentStatus === 'PAID'
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {order.paymentStatus}
                    </button>
                  ) : (
                    <span
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                        order.paymentStatus === 'PAID'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#C9A45C]/10 text-xs">
                  <div>
                    <span className="text-[#A0A0A0] block">Size / Qty</span>
                    <span className="font-mono text-[#F4E8D0] tabular-nums">
                      {order.size} × {order.quantity}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#A0A0A0] block">Mobile</span>
                    <span className="font-mono text-[#F4E8D0] tabular-nums">
                      {isAdmin
                        ? order.mobileNumber || order.maskedMobileNumber
                        : order.maskedMobileNumber}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#A0A0A0] block">Total</span>
                    <span className="font-mono font-semibold text-[#C9A45C] tabular-nums">
                      {formatCurrency(order.totalPrice)}
                    </span>
                  </div>
                </div>

                {isAdmin && (onEditOrder || onDeleteOrder) && (
                  <div className="no-print flex items-center justify-end gap-2 pt-2 border-t border-[#C9A45C]/10">
                    {onEditOrder && (
                      <button
                        type="button"
                        onClick={() => onEditOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A45C]/25 px-3 py-1.5 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    )}
                    {onDeleteOrder && (
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="no-print flex items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#A0A0A0] tabular-nums">
                Page {safePage} of {totalPages} · Showing {paginatedOrders.length} of{' '}
                {filteredOrders.length} orders
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#C9A45C]/25 bg-[#0D111A] px-3 py-1.5 text-xs font-medium text-[#F4E8D0] disabled:opacity-40 hover:border-[#C9A45C] transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#C9A45C]/25 bg-[#0D111A] px-3 py-1.5 text-xs font-medium text-[#F4E8D0] disabled:opacity-40 hover:border-[#C9A45C] transition-colors"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
