import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import type {
  ActivityLogEntry,
  OrderFormInput,
  OrderRecord,
  PaymentStatus,
  PrivateOrder,
  PublicOrder,
} from '../types/order';
import { formatSerialNumber, getUnitPrice, maskPhoneNumber } from '../utils/pricing';

export function subscribePublicOrders(
  onData: (orders: PublicOrder[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'publicOrders';
  const q = query(collection(db, path), orderBy('serialNumber', 'desc'), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((docSnap) => docSnap.data() as PublicOrder);
      onData(orders);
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

export function subscribePrivateOrders(
  onData: (privateMap: Record<string, PrivateOrder>) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'privateOrders';
  const q = query(collection(db, path), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const map: Record<string, PrivateOrder> = {};
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as PrivateOrder;
        map[data.orderId] = data;
      }
      onData(map);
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

export function subscribeActivityLogs(
  onData: (logs: ActivityLogEntry[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = 'activityLogs';
  const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const logs = snapshot.docs.map((docSnap) => docSnap.data() as ActivityLogEntry);
      onData(logs);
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

export async function createOrderAtomic(
  input: OrderFormInput,
  adminUid: string,
  adminEmail: string
): Promise<{ orderId: string; serialNumber: number }> {
  const publicCol = collection(db, 'publicOrders');
  const publicRef = doc(publicCol);
  const orderId = publicRef.id;
  const privateRef = doc(db, 'privateOrders', orderId);
  const counterRef = doc(db, 'counters', 'hoodieOrders');
  const logRef = doc(collection(db, 'activityLogs'));

  const unitPrice = getUnitPrice(input.hoodieType);
  const totalPrice = input.quantity * unitPrice;
  const trimmedName = input.studentName.trim();
  const trimmedRoll = input.collegeRoll.trim();
  const trimmedMobile = input.mobileNumber.trim();
  const trimmedGroup = input.group.trim();
  const maskedMobileNumber = maskPhoneNumber(trimmedMobile);

  try {
    const serialNumber = await runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const currentSerial = counterSnap.exists()
        ? Number(counterSnap.data().currentSerial || 0)
        : 0;
      const nextSerial = currentSerial + 1;

      tx.set(counterRef, {
        currentSerial: nextSerial,
        updatedAt: serverTimestamp(),
      });

      tx.set(publicRef, {
        orderId,
        serialNumber: nextSerial,
        studentName: trimmedName,
        collegeRoll: trimmedRoll,
        group: trimmedGroup,
        hoodieType: input.hoodieType,
        size: input.size,
        quantity: input.quantity,
        unitPrice,
        totalPrice,
        paymentStatus: input.paymentStatus,
        maskedMobileNumber,
        orderDate: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: adminUid,
      });

      tx.set(privateRef, {
        orderId,
        mobileNumber: trimmedMobile,
        updatedAt: serverTimestamp(),
      });

      tx.set(logRef, {
        logId: logRef.id,
        adminUid,
        adminEmail,
        action: 'CREATE_ORDER',
        orderId,
        summary: `Created ${formatSerialNumber(nextSerial)} for ${trimmedName} (${input.hoodieType}, ${input.size} x${input.quantity}, ${input.paymentStatus})`,
        timestamp: serverTimestamp(),
      });

      return nextSerial;
    });

    return { orderId, serialNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `publicOrders/${orderId}`, auth);
  }
}

export async function updateOrderAtomic(
  existingOrder: OrderRecord,
  input: OrderFormInput,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const orderId = existingOrder.orderId;
  const publicRef = doc(db, 'publicOrders', orderId);
  const privateRef = doc(db, 'privateOrders', orderId);
  const logRef = doc(collection(db, 'activityLogs'));

  const unitPrice = getUnitPrice(input.hoodieType);
  const totalPrice = input.quantity * unitPrice;
  const trimmedName = input.studentName.trim();
  const trimmedRoll = input.collegeRoll.trim();
  const trimmedMobile = input.mobileNumber.trim();
  const trimmedGroup = input.group.trim();
  const maskedMobileNumber = maskPhoneNumber(trimmedMobile);

  try {
    const batch = writeBatch(db);

    batch.update(publicRef, {
      studentName: trimmedName,
      collegeRoll: trimmedRoll,
      group: trimmedGroup,
      hoodieType: input.hoodieType,
      size: input.size,
      quantity: input.quantity,
      unitPrice,
      totalPrice,
      paymentStatus: input.paymentStatus,
      maskedMobileNumber,
      updatedAt: serverTimestamp(),
    });

    batch.update(privateRef, {
      mobileNumber: trimmedMobile,
      updatedAt: serverTimestamp(),
    });

    batch.set(logRef, {
      logId: logRef.id,
      adminUid,
      adminEmail,
      action: 'UPDATE_ORDER',
      orderId,
      summary: `Updated ${formatSerialNumber(existingOrder.serialNumber)} for ${trimmedName} (${input.hoodieType}, ${input.size} x${input.quantity}, ${input.paymentStatus})`,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicOrders/${orderId}`, auth);
  }
}

export async function toggleOrderPaymentStatus(
  order: OrderRecord,
  nextStatus: PaymentStatus,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const orderId = order.orderId;
  const publicRef = doc(db, 'publicOrders', orderId);
  const logRef = doc(collection(db, 'activityLogs'));

  try {
    const batch = writeBatch(db);
    batch.update(publicRef, {
      paymentStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });

    batch.set(logRef, {
      logId: logRef.id,
      adminUid,
      adminEmail,
      action: 'UPDATE_PAYMENT',
      orderId,
      summary: `Marked ${formatSerialNumber(order.serialNumber)} (${order.studentName}) as ${nextStatus}`,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicOrders/${orderId}`, auth);
  }
}

export async function deleteOrderAtomic(
  order: OrderRecord,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const orderId = order.orderId;
  const publicRef = doc(db, 'publicOrders', orderId);
  const privateRef = doc(db, 'privateOrders', orderId);
  const logRef = doc(collection(db, 'activityLogs'));

  try {
    const batch = writeBatch(db);
    batch.delete(publicRef);
    batch.delete(privateRef);
    batch.set(logRef, {
      logId: logRef.id,
      adminUid,
      adminEmail,
      action: 'DELETE_ORDER',
      orderId,
      summary: `Deleted ${formatSerialNumber(order.serialNumber)} (${order.studentName}, Roll ${order.collegeRoll})`,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `publicOrders/${orderId}`, auth);
  }
}
