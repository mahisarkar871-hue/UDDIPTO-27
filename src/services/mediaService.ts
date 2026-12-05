import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_BRAND_LOGO, HOODIE_MEDIA } from '../constants/products';
import { auth, db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import type { SiteAssetId, SiteAssetRecord } from '../types/order';

export const MAX_MEDIA_URL_LENGTH = 450_000;

export const SITE_ASSET_META: Record<
  SiteAssetId,
  { label: string; description: string; defaultUrl: string; maxDimension: number }
> = {
  brandLogo: {
    label: 'Top-Left & Brand Logo',
    description: 'Displayed in the top-left workspace header and brand crest.',
    defaultUrl: DEFAULT_BRAND_LOGO,
    maxDimension: 480,
  },
  nonZipperFront: {
    label: 'Non-Zipper Hoodie · Front',
    description: 'Front studio preview image for Non-Zipper Edition (৳670).',
    defaultUrl: HOODIE_MEDIA.nonZipper.front,
    maxDimension: 960,
  },
  nonZipperBack: {
    label: 'Non-Zipper Hoodie · Back',
    description: 'Back studio preview image for Non-Zipper Edition (৳670).',
    defaultUrl: HOODIE_MEDIA.nonZipper.back,
    maxDimension: 960,
  },
  zipperFront: {
    label: 'Zipper Hoodie · Front',
    description: 'Front studio preview image for Zipper Edition (৳720).',
    defaultUrl: HOODIE_MEDIA.zipper.front,
    maxDimension: 960,
  },
  zipperBack: {
    label: 'Zipper Hoodie · Back',
    description: 'Back studio preview image for Zipper Edition (৳720).',
    defaultUrl: HOODIE_MEDIA.zipper.back,
    maxDimension: 960,
  },
};

export function isValidMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 5 || trimmed.length > MAX_MEDIA_URL_LENGTH) {
    return false;
  }
  return /^(https:\/\/|\/|data:image\/(jpeg|jpg|png|webp|gif);base64,).+/.test(trimmed);
}

export async function compressImageFileToDataUrl(
  file: File,
  maxDimension: number
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image file must be 15 MB or smaller.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not decode the selected image file.'));
      element.src = objectUrl;
    });

    let targetDim = maxDimension;
    const preservePng = file.type === 'image/png';

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const scale = Math.min(1, targetDim / Math.max(img.width, img.height, 1));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser canvas image processing is unavailable.');
      }
      ctx.drawImage(img, 0, 0, width, height);

      if (preservePng && attempt === 0) {
        const pngUrl = canvas.toDataURL('image/png');
        if (pngUrl.length <= 380_000) {
          return pngUrl;
        }
      }

      const quality = Math.max(0.55, 0.86 - attempt * 0.08);
      const jpegUrl = canvas.toDataURL('image/jpeg', quality);
      if (jpegUrl.length <= 380_000) {
        return jpegUrl;
      }

      targetDim = Math.round(targetDim * 0.78);
    }

    throw new Error('Image is still too large after compression. Please use a smaller image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function subscribeSiteAssets(
  onData: (overrides: Partial<Record<SiteAssetId, string>>) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'siteAssets';
  const q = query(collection(db, path), limit(10));

  return onSnapshot(
    q,
    (snapshot) => {
      const next: Partial<Record<SiteAssetId, string>> = {};
      for (const docSnap of snapshot.docs) {
        const record = docSnap.data() as SiteAssetRecord;
        if (record?.assetId && typeof record.imageUrl === 'string') {
          next[record.assetId] = record.imageUrl;
        }
      }
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path, auth);
      } catch (err) {
        if (onError && err instanceof Error) {
          onError(err);
        }
      }
    }
  );
}

export async function saveSiteAsset(
  assetId: SiteAssetId,
  imageUrl: string,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const cleanedUrl = imageUrl.trim();
  if (!isValidMediaUrl(cleanedUrl)) {
    throw new Error('Provide a valid https:// URL, local asset path, or compressed image.');
  }

  const batch = writeBatch(db);
  const assetRef = doc(db, 'siteAssets', assetId);
  batch.set(assetRef, {
    assetId,
    imageUrl: cleanedUrl,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid,
  });

  const logRef = doc(collection(db, 'activityLogs'));
  batch.set(logRef, {
    logId: logRef.id,
    adminUid,
    adminEmail,
    action: 'UPDATE_MEDIA',
    orderId: assetId,
    summary: `Updated ${SITE_ASSET_META[assetId].label} image`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `siteAssets/${assetId}`, auth);
  }
}

export async function resetSiteAsset(
  assetId: SiteAssetId,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'siteAssets', assetId));

  const logRef = doc(collection(db, 'activityLogs'));
  batch.set(logRef, {
    logId: logRef.id,
    adminUid,
    adminEmail,
    action: 'UPDATE_MEDIA',
    orderId: assetId,
    summary: `Reset ${SITE_ASSET_META[assetId].label} to default image`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `siteAssets/${assetId}`, auth);
  }
}
