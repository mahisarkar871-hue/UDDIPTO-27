import { useState } from 'react';
import { ArrowRight, Pencil, Plus } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { HOODIE_MEDIA } from '../constants/products';
import { useSiteMedia } from '../context/SiteMediaContext';
import type { AppRoute, DashboardStats, HoodieType } from '../types/order';
import { formatCurrency } from '../utils/pricing';

interface ShowcasePageProps {
  stats: DashboardStats;
  isAdmin: boolean;
  onNavigate: (route: AppRoute) => void;
  onQuickAddOrder: (type: HoodieType) => void;
}

export function ShowcasePage({
  stats,
  isAdmin,
  onNavigate,
  onQuickAddOrder,
}: ShowcasePageProps) {
  const { media, openMediaEditor } = useSiteMedia();
  const [nonZipperSide, setNonZipperSide] = useState<'front' | 'back'>('front');
  const [zipperSide, setZipperSide] = useState<'front' | 'back'>('front');

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-[#C9A45C]/30 bg-gradient-to-br from-[#101D39]/80 via-[#0C101A] to-[#08090C] p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-medium tracking-[0.2em] uppercase text-[#C9A45C]">
              Rangpur Government College · HSC Batch 2027
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#F4E8D0] leading-[1.12] text-balance">
              UDDIPTO 27 – WEAR YOUR ATTITUDE
            </h1>
            <p className="text-base sm:text-lg text-[#F4E8D0]/80 max-w-xl">
              A Batch. An Emotion. A Legacy.
            </p>
            <p className="text-sm text-[#A0A0A0] leading-relaxed max-w-xl">
              Crafted exclusively for the HSC 2027 batch of Rangpur Government College in heavyweight brushed fleece with antique metallic gold crest embroidery and back insignia.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C9A45C] px-5 py-3 text-xs font-semibold text-[#08090C] hover:bg-[#d8b46e] transition-colors whitespace-nowrap"
              >
                Open Live Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('non-zipper')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#08090C]/70 px-4 py-3 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] transition-colors whitespace-nowrap"
              >
                Non-Zipper Orders ({stats.nonZipperOrders})
              </button>
              <button
                type="button"
                onClick={() => onNavigate('zipper')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#08090C]/70 px-4 py-3 text-xs font-medium text-[#F4E8D0] hover:border-[#C9A45C] transition-colors whitespace-nowrap"
              >
                Zipper Orders ({stats.zipperOrders})
              </button>
            </div>
          </div>

          {/* Front & Back Hero Dual Preview */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="relative rounded-2xl border border-[#C9A45C]/25 bg-[#08090C] overflow-hidden">
              <div className="aspect-[3/4]">
                <ProductImage
                  src={media.zipperFront}
                  alt="UDDIPTO 27 Hoodie Front Design"
                  className="w-full h-full object-cover"
                />
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => openMediaEditor('zipperFront')}
                  title="Edit Zipper Front Photo"
                  aria-label="Edit Zipper Front Photo"
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg border border-[#C9A45C]/50 bg-[#08090C]/85 px-2.5 py-1 text-[11px] font-medium text-[#C9A45C] backdrop-blur-sm hover:bg-[#101D39] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              )}
              <div className="px-3 py-2 text-[11px] font-medium text-[#C9A45C] border-t border-[#C9A45C]/15 text-center">
                Front Crest View
              </div>
            </div>
            <div className="relative rounded-2xl border border-[#C9A45C]/25 bg-[#08090C] overflow-hidden">
              <div className="aspect-[3/4]">
                <ProductImage
                  src={media.nonZipperBack}
                  alt="UDDIPTO 27 Hoodie Back Design"
                  className="w-full h-full object-cover"
                />
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => openMediaEditor('nonZipperBack')}
                  title="Edit Non-Zipper Back Photo"
                  aria-label="Edit Non-Zipper Back Photo"
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg border border-[#C9A45C]/50 bg-[#08090C]/85 px-2.5 py-1 text-[11px] font-medium text-[#C9A45C] backdrop-blur-sm hover:bg-[#101D39] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              )}
              <div className="px-3 py-2 text-[11px] font-medium text-[#C9A45C] border-t border-[#C9A45C]/15 text-center">
                Back Insignia View
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Cards */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#F4E8D0]">
              Official Batch Editions
            </h2>
            <p className="text-sm text-[#A0A0A0] mt-1">
              Inspect front and back product views or jump directly into each edition’s live order ledger.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* NON-ZIPPER HOODIE CARD */}
          <article className="rounded-2xl border border-[#C9A45C]/30 bg-[#0D111A] overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] bg-[#08090C] overflow-hidden">
              <ProductImage
                src={
                  nonZipperSide === 'front'
                    ? media.nonZipperFront
                    : media.nonZipperBack
                }
                alt={`NON-ZIPPER HOODIE (${nonZipperSide} view)`}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    openMediaEditor(nonZipperSide === 'front' ? 'nonZipperFront' : 'nonZipperBack')
                  }
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C9A45C]/50 bg-[#08090C]/85 px-3 py-1.5 text-[11px] font-semibold text-[#C9A45C] backdrop-blur-sm hover:bg-[#101D39] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit {nonZipperSide === 'front' ? 'Front' : 'Back'} Photo
                </button>
              )}
              <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-[#C9A45C]/40 bg-[#08090C]/85 p-1 backdrop-blur-sm">
                {(['front', 'back'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setNonZipperSide(side)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                      nonZipperSide === side
                        ? 'bg-[#C9A45C] text-[#08090C]'
                        : 'text-[#F4E8D0]/80 hover:text-[#F4E8D0]'
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl font-bold text-[#F4E8D0]">
                    {HOODIE_MEDIA.nonZipper.name}
                  </h3>
                  <span className="font-mono text-xl font-bold text-[#C9A45C] tabular-nums">
                    {formatCurrency(HOODIE_MEDIA.nonZipper.price)}
                  </span>
                </div>
                <p className="text-xs text-[#C9A45C]/85 mt-1">{HOODIE_MEDIA.nonZipper.fabric}</p>
                <p className="text-sm text-[#A0A0A0] mt-2 leading-relaxed">
                  {HOODIE_MEDIA.nonZipper.details}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C9A45C]/15">
                <span className="text-xs text-[#A0A0A0] tabular-nums">
                  {stats.nonZipperOrders} orders · {stats.nonZipperHoodies} hoodies
                </span>

                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onQuickAddOrder('NON_ZIPPER')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C]/40 px-3 py-2 text-xs font-semibold text-[#C9A45C] hover:bg-[#C9A45C]/10 transition-colors whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Order
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('non-zipper')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#101D39] border border-[#C9A45C]/40 px-4 py-2 text-xs font-semibold text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors whitespace-nowrap"
                  >
                    View Orders
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* ZIPPER HOODIE CARD */}
          <article className="rounded-2xl border border-[#C9A45C]/30 bg-[#0D111A] overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] bg-[#08090C] overflow-hidden">
              <ProductImage
                src={
                  zipperSide === 'front'
                    ? media.zipperFront
                    : media.zipperBack
                }
                alt={`ZIPPER HOODIE (${zipperSide} view)`}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    openMediaEditor(zipperSide === 'front' ? 'zipperFront' : 'zipperBack')
                  }
                  className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C9A45C]/50 bg-[#08090C]/85 px-3 py-1.5 text-[11px] font-semibold text-[#C9A45C] backdrop-blur-sm hover:bg-[#101D39] transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit {zipperSide === 'front' ? 'Front' : 'Back'} Photo
                </button>
              )}
              <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg border border-[#C9A45C]/40 bg-[#08090C]/85 p-1 backdrop-blur-sm">
                {(['front', 'back'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setZipperSide(side)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                      zipperSide === side
                        ? 'bg-[#C9A45C] text-[#08090C]'
                        : 'text-[#F4E8D0]/80 hover:text-[#F4E8D0]'
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl font-bold text-[#F4E8D0]">
                    {HOODIE_MEDIA.zipper.name}
                  </h3>
                  <span className="font-mono text-xl font-bold text-[#C9A45C] tabular-nums">
                    {formatCurrency(HOODIE_MEDIA.zipper.price)}
                  </span>
                </div>
                <p className="text-xs text-[#C9A45C]/85 mt-1">{HOODIE_MEDIA.zipper.fabric}</p>
                <p className="text-sm text-[#A0A0A0] mt-2 leading-relaxed">
                  {HOODIE_MEDIA.zipper.details}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#C9A45C]/15">
                <span className="text-xs text-[#A0A0A0] tabular-nums">
                  {stats.zipperOrders} orders · {stats.zipperHoodies} hoodies
                </span>

                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onQuickAddOrder('ZIPPER')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C]/40 px-3 py-2 text-xs font-semibold text-[#C9A45C] hover:bg-[#C9A45C]/10 transition-colors whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Order
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('zipper')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#101D39] border border-[#C9A45C]/40 px-4 py-2 text-xs font-semibold text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] transition-colors whitespace-nowrap"
                  >
                    View Orders
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
