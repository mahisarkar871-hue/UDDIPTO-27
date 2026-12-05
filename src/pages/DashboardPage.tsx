import { ArrowRight, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AppRoute, DashboardStats, HoodieType } from '../types/order';
import { formatCurrency, HOODIE_SIZES } from '../utils/pricing';

interface DashboardPageProps {
  stats: DashboardStats;
  loading: boolean;
  isAdmin: boolean;
  onNavigate: (route: AppRoute) => void;
  onQuickAddOrder: (type: HoodieType) => void;
}

const PIE_COLORS = ['#C9A45C', '#3B5998'];

export function DashboardPage({
  stats,
  loading,
  isAdmin,
  onNavigate,
  onQuickAddOrder,
}: DashboardPageProps) {
  const pieData = [
    { name: 'Non-Zipper (৳670)', value: stats.nonZipperHoodies },
    { name: 'Zipper (৳720)', value: stats.zipperHoodies },
  ];

  const hasPieData = stats.nonZipperHoodies + stats.zipperHoodies > 0;

  const sizeData = HOODIE_SIZES.map((size) => ({
    size,
    Orders: stats.sizeDistribution[size].orders,
    Hoodies: stats.sizeDistribution[size].hoodies,
  }));

  const paidRate =
    stats.totalOrders > 0
      ? Math.round((stats.totalPaidOrders / stats.totalOrders) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4E8D0]">
            {isAdmin ? 'Admin Command Dashboard' : 'Public Batch Dashboard'}
          </h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Real-time hoodie orders, size breakdown, and paid collection summary for HSC 2027.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('non-zipper')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C]/30 bg-[#0D111A] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] transition-colors whitespace-nowrap"
          >
            Non-Zipper Ledger
            <ArrowRight className="h-3.5 w-3.5 text-[#C9A45C]" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('zipper')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C]/30 bg-[#0D111A] px-3.5 py-2 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] transition-colors whitespace-nowrap"
          >
            Zipper Ledger
            <ArrowRight className="h-3.5 w-3.5 text-[#C9A45C]" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onQuickAddOrder('NON_ZIPPER')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C9A45C] px-4 py-2 text-xs font-semibold text-[#08090C] hover:bg-[#d7b46d] transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              New Order
            </button>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-[#C9A45C]/15 bg-[#0D111A] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Total Orders</div>
            <div className="mt-2 font-serif text-3xl font-bold text-[#F4E8D0] tabular-nums">
              {stats.totalOrders}
            </div>
            <div className="mt-1 text-[11px] text-[#A0A0A0]">Verified records</div>
          </div>

          <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Total Hoodies</div>
            <div className="mt-2 font-serif text-3xl font-bold text-[#F4E8D0] tabular-nums">
              {stats.totalHoodies}
            </div>
            <div className="mt-1 text-[11px] text-[#A0A0A0]">Combined units</div>
          </div>

          <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Zipper Orders</div>
            <div className="mt-2 font-serif text-3xl font-bold text-[#F4E8D0] tabular-nums">
              {stats.zipperOrders}
            </div>
            <div className="mt-1 text-[11px] text-[#C9A45C] tabular-nums">
              {stats.zipperHoodies} hoodies · ৳720/unit
            </div>
          </div>

          <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Non-Zipper Orders</div>
            <div className="mt-2 font-serif text-3xl font-bold text-[#F4E8D0] tabular-nums">
              {stats.nonZipperOrders}
            </div>
            <div className="mt-1 text-[11px] text-[#C9A45C] tabular-nums">
              {stats.nonZipperHoodies} hoodies · ৳670/unit
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Total Paid Orders</div>
            <div className="mt-2 font-serif text-3xl font-bold text-emerald-300 tabular-nums">
              {stats.totalPaidOrders}
            </div>
            <div className="mt-1 text-[11px] text-[#A0A0A0] tabular-nums">
              {paidRate}% completion
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-[#0D111A] p-5">
            <div className="text-xs text-[#A0A0A0]">Total Pending Orders</div>
            <div className="mt-2 font-serif text-3xl font-bold text-amber-300 tabular-nums">
              {stats.totalPendingOrders}
            </div>
            <div className="mt-1 text-[11px] text-[#A0A0A0] tabular-nums">
              {formatCurrency(stats.pendingAmount)} due
            </div>
          </div>

          <div className="col-span-2 rounded-2xl border border-[#C9A45C]/45 bg-gradient-to-br from-[#101D39]/70 to-[#0D111A] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#C9A45C]">
                Total Collection (Paid Orders Only)
              </span>
              <span className="text-xs text-[#A0A0A0] tabular-nums">
                {stats.totalPaidOrders} / {stats.totalOrders} settled
              </span>
            </div>
            <div className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#C9A45C] tabular-nums">
              {formatCurrency(stats.totalCollection)}
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#08090C] overflow-hidden">
              <div
                className="h-full bg-[#C9A45C] transition-all duration-300"
                style={{ width: `${paidRate}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pie Chart: Hoodie Types */}
        <div className="lg:col-span-5 rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-6 flex flex-col">
          <h2 className="font-serif text-lg font-semibold text-[#F4E8D0]">
            Hoodie Type Breakdown
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-0.5">
            Share of total hoodies ordered by style
          </p>

          <div className="h-64 mt-4 flex items-center justify-center">
            {hasPieData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#08090C',
                      border: '1px solid rgba(201,164,92,0.4)',
                      borderRadius: '12px',
                      color: '#F4E8D0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-[#A0A0A0]">
                No hoodie quantity data recorded yet.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#C9A45C]/15 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#F4E8D0] flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#C9A45C]" />
                Non-Zipper
              </span>
              <span className="font-mono text-[#C9A45C] tabular-nums">
                {stats.nonZipperHoodies}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#F4E8D0] flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#3B5998]" />
                Zipper
              </span>
              <span className="font-mono text-[#F4E8D0] tabular-nums">
                {stats.zipperHoodies}
              </span>
            </div>
          </div>
        </div>

        {/* Bar Chart: Size Distribution */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] p-6 flex flex-col">
          <h2 className="font-serif text-lg font-semibold text-[#F4E8D0]">
            Size-Wise Distribution
          </h2>
          <p className="text-xs text-[#A0A0A0] mt-0.5">
            Orders and total hoodie units across M, L, XL, and XXL
          </p>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sizeData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,164,92,0.12)" vertical={false} />
                <XAxis
                  dataKey="size"
                  stroke="#A0A0A0"
                  tick={{ fill: '#F4E8D0', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#A0A0A0"
                  tick={{ fill: '#A0A0A0', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#08090C',
                    border: '1px solid rgba(201,164,92,0.4)',
                    borderRadius: '12px',
                    color: '#F4E8D0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Hoodies" fill="#C9A45C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Orders" fill="#2A4478" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-4 gap-3 pt-4 border-t border-[#C9A45C]/15">
            {HOODIE_SIZES.map((sz) => (
              <div key={sz} className="text-center">
                <div className="font-mono text-xs font-semibold text-[#C9A45C]">{sz}</div>
                <div className="text-sm font-semibold text-[#F4E8D0] tabular-nums mt-0.5">
                  {stats.sizeDistribution[sz].hoodies}
                </div>
                <div className="text-[11px] text-[#A0A0A0] tabular-nums">
                  {stats.sizeDistribution[sz].orders} orders
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
