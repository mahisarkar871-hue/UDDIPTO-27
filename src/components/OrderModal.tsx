import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  HoodieSize,
  HoodieType,
  OrderFormInput,
  OrderRecord,
  PaymentStatus,
} from '../types/order';
import {
  calculateOrderTotal,
  COLLEGE_GROUPS,
  formatCurrency,
  formatSerialNumber,
  getUnitPrice,
  HOODIE_SIZES,
  validateOrderInput,
} from '../utils/pricing';

interface OrderModalProps {
  open: boolean;
  defaultHoodieType: HoodieType;
  editingOrder: OrderRecord | null;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (input: OrderFormInput) => Promise<void>;
}

const EMPTY_FORM = (hoodieType: HoodieType): OrderFormInput => ({
  studentName: '',
  collegeRoll: '',
  mobileNumber: '',
  group: 'Science',
  hoodieType,
  size: 'L',
  quantity: 1,
  paymentStatus: 'PENDING',
});

export function OrderModal({
  open,
  defaultHoodieType,
  editingOrder,
  busy = false,
  onClose,
  onSubmit,
}: OrderModalProps) {
  const [form, setForm] = useState<OrderFormInput>(() => EMPTY_FORM(defaultHoodieType));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingOrder) {
      setForm({
        studentName: editingOrder.studentName,
        collegeRoll: editingOrder.collegeRoll,
        mobileNumber: editingOrder.mobileNumber || '',
        group: editingOrder.group || 'Science',
        hoodieType: editingOrder.hoodieType,
        size: editingOrder.size,
        quantity: editingOrder.quantity,
        paymentStatus: editingOrder.paymentStatus,
      });
    } else {
      setForm(EMPTY_FORM(defaultHoodieType));
    }
    setErrors({});
  }, [open, editingOrder, defaultHoodieType]);

  if (!open) return null;

  const unitPrice = getUnitPrice(form.hoodieType);
  const totalPrice = calculateOrderTotal(form.hoodieType, form.quantity);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateOrderInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    await onSubmit(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#C9A45C]/35 bg-[#0D111A] text-[#F4E8D0] p-6 sm:p-7 shadow-2xl my-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#C9A45C]/15">
          <div>
            <h2 id="order-modal-title" className="font-serif text-2xl font-semibold text-[#F4E8D0]">
              {editingOrder
                ? `Edit Order ${formatSerialNumber(editingOrder.serialNumber)}`
                : 'New Hoodie Order'}
            </h2>
            <p className="text-xs text-[#A0A0A0] mt-1">
              Unit pricing and serial numbers are verified automatically on submission.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className="text-[#A0A0A0] hover:text-[#F4E8D0] transition-colors p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="studentName" className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Student Name *
              </label>
              <input
                id="studentName"
                type="text"
                required
                maxLength={100}
                value={form.studentName}
                onChange={(e) => setForm((prev) => ({ ...prev, studentName: e.target.value }))}
                placeholder="e.g. Mahi Sarkar"
                className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F4E8D0] placeholder-[#A0A0A0]/50 focus:border-[#C9A45C] focus:outline-none"
              />
              {errors.studentName && (
                <p className="mt-1 text-xs text-rose-400">{errors.studentName}</p>
              )}
            </div>

            <div>
              <label htmlFor="collegeRoll" className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                College Roll *
              </label>
              <input
                id="collegeRoll"
                type="text"
                required
                maxLength={40}
                value={form.collegeRoll}
                onChange={(e) => setForm((prev) => ({ ...prev, collegeRoll: e.target.value }))}
                placeholder="e.g. 270145"
                className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F4E8D0] placeholder-[#A0A0A0]/50 tabular-nums focus:border-[#C9A45C] focus:outline-none"
              />
              {errors.collegeRoll && (
                <p className="mt-1 text-xs text-rose-400">{errors.collegeRoll}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mobileNumber" className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Mobile Number (Private) *
              </label>
              <input
                id="mobileNumber"
                type="tel"
                required
                maxLength={20}
                value={form.mobileNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                placeholder="e.g. 01712345678"
                className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F4E8D0] placeholder-[#A0A0A0]/50 tabular-nums focus:border-[#C9A45C] focus:outline-none"
              />
              {errors.mobileNumber && (
                <p className="mt-1 text-xs text-rose-400">{errors.mobileNumber}</p>
              )}
            </div>

            <div>
              <label htmlFor="group" className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Academic Group
              </label>
              <select
                id="group"
                value={form.group}
                onChange={(e) => setForm((prev) => ({ ...prev, group: e.target.value }))}
                className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F4E8D0] focus:border-[#C9A45C] focus:outline-none"
              >
                {COLLEGE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Hoodie Type *
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: 'NON_ZIPPER', label: 'Non-Zipper', price: '৳670' },
                    { value: 'ZIPPER', label: 'Zipper', price: '৳720' },
                  ] as const
                ).map((item) => {
                  const active = form.hoodieType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, hoodieType: item.value }))
                      }
                      className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#C9A45C] bg-[#101D39] text-[#F4E8D0]'
                          : 'border-[#C9A45C]/20 bg-[#08090C] text-[#A0A0A0] hover:text-[#F4E8D0]'
                      }`}
                    >
                      <div className="text-xs font-semibold whitespace-nowrap">{item.label}</div>
                      <div className="text-[11px] text-[#C9A45C] tabular-nums">{item.price}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Size *
              </span>
              <div className="grid grid-cols-4 gap-2">
                {HOODIE_SIZES.map((sz: HoodieSize) => {
                  const active = form.size === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, size: sz }))}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#C9A45C] bg-[#101D39] text-[#C9A45C]'
                          : 'border-[#C9A45C]/20 bg-[#08090C] text-[#A0A0A0] hover:text-[#F4E8D0]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="quantity" className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Quantity *
              </label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={50}
                step={1}
                required
                value={form.quantity}
                onChange={(e) => {
                  const parsed = Number.parseInt(e.target.value, 10);
                  setForm((prev) => ({
                    ...prev,
                    quantity: Number.isNaN(parsed) ? 0 : parsed,
                  }));
                }}
                className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-sm text-[#F4E8D0] tabular-nums focus:border-[#C9A45C] focus:outline-none"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs text-rose-400">{errors.quantity}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5">
                Payment Status *
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['PAID', 'PENDING'] as PaymentStatus[]).map((status) => {
                  const active = form.paymentStatus === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, paymentStatus: status }))}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? status === 'PAID'
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                            : 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                          : 'border-[#C9A45C]/20 bg-[#08090C] text-[#A0A0A0] hover:text-[#F4E8D0]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#C9A45C]/30 bg-[#101D39]/40 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#A0A0A0]">
              <span>Unit Price: </span>
              <span className="font-mono text-[#F4E8D0] tabular-nums">
                {formatCurrency(unitPrice)}
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Quantity: </span>
              <span className="font-mono text-[#F4E8D0] tabular-nums">
                {form.quantity > 0 ? form.quantity : 0}
              </span>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#A0A0A0]">Live Total Preview</div>
              <div className="font-serif text-xl font-bold text-[#C9A45C] tabular-nums">
                {formatCurrency(totalPrice)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 py-2.5 rounded-xl border border-[#C9A45C]/25 text-sm font-medium text-[#F4E8D0] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#C9A45C] text-sm font-semibold text-[#08090C] hover:bg-[#d7b46d] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {busy ? 'Saving Order...' : editingOrder ? 'Save Changes' : 'Confirm Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
