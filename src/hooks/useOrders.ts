import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  subscribePrivateOrders,
  subscribePublicOrders,
} from '../services/orderService';
import type { DashboardStats, OrderRecord, PrivateOrder, PublicOrder } from '../types/order';
import { computeDashboardStats } from '../utils/pricing';

interface UseOrdersResult {
  orders: OrderRecord[];
  stats: DashboardStats;
  loading: boolean;
  error: string | null;
}

export function useOrders(): UseOrdersResult {
  const { accessMode, isAdmin } = useAuth();
  const [publicOrders, setPublicOrders] = useState<PublicOrder[]>([]);
  const [privateOrdersMap, setPrivateOrdersMap] = useState<Record<string, PrivateOrder>>({});
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (accessMode === 'gateway') {
      setPublicOrders([]);
      setLoadingPublic(false);
      return;
    }

    setLoadingPublic(true);
    setError(null);

    const unsubscribe = subscribePublicOrders(
      (data) => {
        setPublicOrders(data);
        setLoadingPublic(false);
      },
      (err) => {
        setError(err.message);
        setLoadingPublic(false);
      }
    );

    return unsubscribe;
  }, [accessMode]);

  useEffect(() => {
    if (!isAdmin) {
      setPrivateOrdersMap({});
      return;
    }

    const unsubscribe = subscribePrivateOrders(
      (dataMap) => {
        setPrivateOrdersMap(dataMap);
      },
      (err) => {
        console.error('Private order stream error:', err);
      }
    );

    return unsubscribe;
  }, [isAdmin]);

  const orders = useMemo<OrderRecord[]>(() => {
    return publicOrders.map((pub) => ({
      ...pub,
      mobileNumber: isAdmin ? privateOrdersMap[pub.orderId]?.mobileNumber : undefined,
    }));
  }, [publicOrders, privateOrdersMap, isAdmin]);

  const stats = useMemo<DashboardStats>(() => computeDashboardStats(orders), [orders]);

  return {
    orders,
    stats,
    loading: loadingPublic,
    error,
  };
}
