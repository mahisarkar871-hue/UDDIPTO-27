import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MediaEditModal } from '../components/MediaEditModal';
import { DEFAULT_BRAND_LOGO, HOODIE_MEDIA } from '../constants/products';
import { subscribeSiteAssets } from '../services/mediaService';
import type { SiteAssetId } from '../types/order';

interface SiteMediaState {
  brandLogo: string;
  nonZipperFront: string;
  nonZipperBack: string;
  zipperFront: string;
  zipperBack: string;
}

interface SiteMediaContextValue {
  media: SiteMediaState;
  isCustomized: (assetId: SiteAssetId) => boolean;
  openMediaEditor: (assetId: SiteAssetId) => void;
}

const DEFAULT_MEDIA: SiteMediaState = {
  brandLogo: DEFAULT_BRAND_LOGO,
  nonZipperFront: HOODIE_MEDIA.nonZipper.front,
  nonZipperBack: HOODIE_MEDIA.nonZipper.back,
  zipperFront: HOODIE_MEDIA.zipper.front,
  zipperBack: HOODIE_MEDIA.zipper.back,
};

const SiteMediaContext = createContext<SiteMediaContextValue | null>(null);

export function SiteMediaProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Partial<Record<SiteAssetId, string>>>({});
  const [editingAsset, setEditingAsset] = useState<SiteAssetId | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeSiteAssets(
      (nextOverrides) => setOverrides(nextOverrides),
      (err) => console.warn('Site media sync fallback to defaults:', err.message)
    );
    return unsubscribe;
  }, []);

  const media = useMemo<SiteMediaState>(
    () => ({
      brandLogo: overrides.brandLogo || DEFAULT_MEDIA.brandLogo,
      nonZipperFront: overrides.nonZipperFront || DEFAULT_MEDIA.nonZipperFront,
      nonZipperBack: overrides.nonZipperBack || DEFAULT_MEDIA.nonZipperBack,
      zipperFront: overrides.zipperFront || DEFAULT_MEDIA.zipperFront,
      zipperBack: overrides.zipperBack || DEFAULT_MEDIA.zipperBack,
    }),
    [overrides]
  );

  const isCustomized = useCallback(
    (assetId: SiteAssetId) => Boolean(overrides[assetId]),
    [overrides]
  );

  const openMediaEditor = useCallback((assetId: SiteAssetId) => {
    setEditingAsset(assetId);
  }, []);

  return (
    <SiteMediaContext.Provider value={{ media, isCustomized, openMediaEditor }}>
      {children}
      <MediaEditModal
        assetId={editingAsset}
        currentUrl={editingAsset ? media[editingAsset] : ''}
        isCustomized={editingAsset ? Boolean(overrides[editingAsset]) : false}
        onClose={() => setEditingAsset(null)}
      />
    </SiteMediaContext.Provider>
  );
}

export function useSiteMedia(): SiteMediaContextValue {
  const ctx = useContext(SiteMediaContext);
  if (!ctx) {
    throw new Error('useSiteMedia must be used within SiteMediaProvider');
  }
  return ctx;
}
