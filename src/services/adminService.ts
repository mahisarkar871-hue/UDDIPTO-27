import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import type { AdminUser } from '../types/order';

export async function fetchAdminProfile(uid: string): Promise<AdminUser | null> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as AdminUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path, auth);
  }
}

export function subscribeAdmins(
  onData: (admins: AdminUser[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'admins';
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const admins = snapshot.docs.map((docSnap) => docSnap.data() as AdminUser);
      onData(admins);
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
