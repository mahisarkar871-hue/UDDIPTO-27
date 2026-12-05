import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, RotateCcw, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  compressImageFileToDataUrl,
  isValidMediaUrl,
  resetSiteAsset,
  saveSiteAsset,
  SITE_ASSET_META,
} from '../services/mediaService';
import type { SiteAssetId } from '../types/order';

interface MediaEditModalProps {
  assetId: SiteAssetId | null;
  currentUrl: string;
  isCustomized: boolean;
  onClose: () => void;
}

export function MediaEditModal({
  assetId,
  currentUrl,
  isCustomized,
  onClose,
}: MediaEditModalProps) {
  const { firebaseUser, isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draftUrl, setDraftUrl] = useState(currentUrl);
  const [processingFile, setProcessingFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    setDraftUrl(currentUrl);
    setPreviewError(false);
  }, [assetId, currentUrl]);

  if (!assetId || !isAdmin || !firebaseUser) {
    return null;
  }

  const meta = SITE_ASSET_META[assetId];

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProcessingFile(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, meta.maxDimension);
      setDraftUrl(compressed);
      setPreviewError(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Unable to process image file.');
    } finally {
      setProcessingFile(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidMediaUrl(draftUrl)) {
      showError('Please upload an image or enter a valid https:// image URL.');
      return;
    }

    setSaving(true);
    try {
      await saveSiteAsset(
        assetId,
        draftUrl,
        firebaseUser.uid,
        firebaseUser.email || 'admin'
      );
      showSuccess(`${meta.label} updated for all visitors.`);
      onClose();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save image.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      await resetSiteAsset(
        assetId,
        firebaseUser.uid,
        firebaseUser.email || 'admin'
      );
      showSuccess(`${meta.label} restored to default.`);
      onClose();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to reset image.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-edit-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#C9A45C]/35 bg-[#0D111A] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl border border-[#C9A45C]/40 bg-[#101D39] flex items-center justify-center text-[#C9A45C]">
              <ImagePlus className="h-4 w-4" />
            </div>
            <div>
              <h2 id="media-edit-title" className="font-serif text-lg font-semibold text-[#F4E8D0]">
                Edit {meta.label}
              </h2>
              <p className="text-xs text-[#A0A0A0]">{meta.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#A0A0A0] hover:text-[#F4E8D0] hover:bg-white/5 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Preview */}
        <div className="rounded-xl border border-[#C9A45C]/25 bg-[#08090C] p-3 flex items-center justify-center">
          {draftUrl && !previewError ? (
            <img
              src={draftUrl}
              alt={meta.label}
              onError={() => setPreviewError(true)}
              className={
                assetId === 'brandLogo'
                  ? 'h-32 w-32 rounded-xl object-cover border border-[#C9A45C]/40'
                  : 'max-h-56 w-auto rounded-lg object-contain'
              }
            />
          ) : (
            <div className="py-10 text-xs text-[#A0A0A0]">
              Image preview unavailable. Upload a file or enter a valid URL.
            </div>
          )}
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={processingFile || saving}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/45 bg-[#101D39] px-4 py-2 text-xs font-semibold text-[#F4E8D0] hover:border-[#C9A45C] hover:text-[#C9A45C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {processingFile ? 'Optimizing Image...' : 'Upload From Device'}
            </button>

            {isCustomized && (
              <button
                type="button"
                onClick={() => void handleReset()}
                disabled={saving || processingFile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="media-url-input"
              className="block text-xs font-medium text-[#F4E8D0]/85 mb-1.5"
            >
              Or Paste Image URL (https://...)
            </label>
            <input
              id="media-url-input"
              type="text"
              value={draftUrl.startsWith('data:image/') ? '' : draftUrl}
              onChange={(e) => {
                setDraftUrl(e.target.value);
                setPreviewError(false);
              }}
              placeholder={
                draftUrl.startsWith('data:image/')
                  ? 'Uploaded image ready (or paste an https:// URL to replace)'
                  : 'https://example.com/image.jpg'
              }
              className="w-full rounded-xl border border-[#C9A45C]/25 bg-[#08090C] px-3.5 py-2.5 text-xs text-[#F4E8D0] placeholder-[#A0A0A0]/45 focus:border-[#C9A45C] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#C9A45C]/15">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#C9A45C]/25 px-4 py-2 text-xs font-medium text-[#A0A0A0] hover:text-[#F4E8D0] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || processingFile}
              className="rounded-xl bg-[#C9A45C] px-5 py-2 text-xs font-semibold text-[#08090C] hover:bg-[#d8b46e] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
