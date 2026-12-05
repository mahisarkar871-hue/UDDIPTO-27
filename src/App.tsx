import { useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OrderModal } from './components/OrderModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteMediaProvider } from './context/SiteMediaContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { useOrders } from './hooks/useOrders';
import { WorkspaceLayout } from './layouts/WorkspaceLayout';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { AdminManagementPage } from './pages/AdminManagementPage';
import { DashboardPage } from './pages/DashboardPage';
import { GatewayPage } from './pages/GatewayPage';
import { OrdersSectionPage } from './pages/OrdersSectionPage';
import { ShowcasePage } from './pages/ShowcasePage';
import {
  createOrderAtomic,
  deleteOrderAtomic,
  toggleOrderPaymentStatus,
  updateOrderAtomic,
} from './services/orderService';
import type {
  AppRoute,
  HoodieType,
  OrderFormInput,
  OrderRecord,
} from './types/order';
import { formatSerialNumber } from './utils/pricing';

function AppShell() {
  const { authReady, accessMode, isAdmin, isOwner, firebaseUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const { orders, stats, loading, error } = useOrders();

  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [defaultHoodieType, setDefaultHoodieType] = useState<HoodieType>('NON_ZIPPER');
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<OrderRecord | null>(null);
  const [mutating, setMutating] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#08090C] text-[#F4E8D0] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 mx-auto rounded-full border-2 border-[#C9A45C]/30 border-t-[#C9A45C] animate-spin" />
          <p className="text-xs tracking-widest uppercase text-[#C9A45C]">
            Initializing UDDIPTO 27...
          </p>
        </div>
      </div>
    );
  }

  // Mandatory Initial Entry Screen
  if (accessMode === 'gateway') {
    return <GatewayPage />;
  }

  const safeNavigate = (route: AppRoute) => {
    if (route === 'activity' && !isAdmin) return;
    if (route === 'admins' && !isOwner) return;
    setCurrentRoute(route);
  };

  const openCreateModal = (type: HoodieType) => {
    if (!isAdmin) return;
    setEditingOrder(null);
    setDefaultHoodieType(type);
    setModalOpen(true);
  };

  const openEditModal = (order: OrderRecord) => {
    if (!isAdmin) return;
    setEditingOrder(order);
    setDefaultHoodieType(order.hoodieType);
    setModalOpen(true);
  };

  const handleOrderSubmit = async (input: OrderFormInput) => {
    if (!isAdmin || !firebaseUser) return;
    setMutating(true);
    try {
      if (editingOrder) {
        await updateOrderAtomic(
          editingOrder,
          input,
          firebaseUser.uid,
          firebaseUser.email || 'admin'
        );
        showSuccess(
          `Updated order ${formatSerialNumber(editingOrder.serialNumber)} for ${input.studentName}.`
        );
      } else {
        const result = await createOrderAtomic(
          input,
          firebaseUser.uid,
          firebaseUser.email || 'admin'
        );
        showSuccess(
          `Created order ${formatSerialNumber(result.serialNumber)} for ${input.studentName}.`
        );
      }
      setModalOpen(false);
      setEditingOrder(null);
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'Unable to save hoodie order.'
      );
    } finally {
      setMutating(false);
    }
  };

  const handleTogglePayment = async (order: OrderRecord) => {
    if (!isAdmin || !firebaseUser) return;
    const nextStatus = order.paymentStatus === 'PAID' ? 'PENDING' : 'PAID';
    try {
      await toggleOrderPaymentStatus(
        order,
        nextStatus,
        firebaseUser.uid,
        firebaseUser.email || 'admin'
      );
      showSuccess(
        `${formatSerialNumber(order.serialNumber)} marked as ${nextStatus}.`
      );
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'Failed to update payment status.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !firebaseUser || !deletingOrder) return;
    setMutating(true);
    try {
      await deleteOrderAtomic(
        deletingOrder,
        firebaseUser.uid,
        firebaseUser.email || 'admin'
      );
      showSuccess(
        `Deleted order ${formatSerialNumber(deletingOrder.serialNumber)}.`
      );
      setDeletingOrder(null);
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'Unable to delete order.'
      );
    } finally {
      setMutating(false);
    }
  };

  const activeRoute: AppRoute =
    (currentRoute === 'activity' && !isAdmin) ||
    (currentRoute === 'admins' && !isOwner)
      ? 'dashboard'
      : currentRoute;

  return (
    <WorkspaceLayout currentRoute={activeRoute} onNavigate={safeNavigate}>
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      {activeRoute === 'dashboard' && (
        <DashboardPage
          stats={stats}
          loading={loading}
          isAdmin={isAdmin}
          onNavigate={safeNavigate}
          onQuickAddOrder={openCreateModal}
        />
      )}

      {activeRoute === 'showcase' && (
        <ShowcasePage
          stats={stats}
          isAdmin={isAdmin}
          onNavigate={safeNavigate}
          onQuickAddOrder={openCreateModal}
        />
      )}

      {activeRoute === 'non-zipper' && (
        <OrdersSectionPage
          hoodieType="NON_ZIPPER"
          orders={orders}
          loading={loading}
          isAdmin={isAdmin}
          onAddOrder={openCreateModal}
          onEditOrder={openEditModal}
          onDeleteOrder={(order) => setDeletingOrder(order)}
          onTogglePayment={(order) => void handleTogglePayment(order)}
        />
      )}

      {activeRoute === 'zipper' && (
        <OrdersSectionPage
          hoodieType="ZIPPER"
          orders={orders}
          loading={loading}
          isAdmin={isAdmin}
          onAddOrder={openCreateModal}
          onEditOrder={openEditModal}
          onDeleteOrder={(order) => setDeletingOrder(order)}
          onTogglePayment={(order) => void handleTogglePayment(order)}
        />
      )}

      {activeRoute === 'activity' && isAdmin && <ActivityLogPage />}

      {activeRoute === 'admins' && isOwner && <AdminManagementPage />}

      {isAdmin && (
        <>
          <OrderModal
            open={modalOpen}
            defaultHoodieType={defaultHoodieType}
            editingOrder={editingOrder}
            busy={mutating}
            onClose={() => {
              if (!mutating) {
                setModalOpen(false);
                setEditingOrder(null);
              }
            }}
            onSubmit={handleOrderSubmit}
          />

          <ConfirmModal
            open={Boolean(deletingOrder)}
            title="Delete Hoodie Order"
            description={
              deletingOrder
                ? `Delete order ${formatSerialNumber(deletingOrder.serialNumber)} for ${deletingOrder.studentName} (Roll ${deletingOrder.collegeRoll})? Both public and private records will be permanently removed.`
                : ''
            }
            confirmLabel="Delete Order"
            busy={mutating}
            onConfirm={() => void handleConfirmDelete()}
            onCancel={() => {
              if (!mutating) setDeletingOrder(null);
            }}
          />
        </>
      )}
    </WorkspaceLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <SiteMediaProvider>
            <AppShell />
          </SiteMediaProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
