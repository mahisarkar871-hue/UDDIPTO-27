import { OrdersTable } from '../components/OrdersTable';
import type { HoodieType, OrderRecord } from '../types/order';

interface OrdersSectionPageProps {
  hoodieType: HoodieType;
  orders: OrderRecord[];
  loading: boolean;
  isAdmin: boolean;
  onAddOrder: (type: HoodieType) => void;
  onEditOrder: (order: OrderRecord) => void;
  onDeleteOrder: (order: OrderRecord) => void;
  onTogglePayment: (order: OrderRecord) => void;
}

export function OrdersSectionPage({
  hoodieType,
  orders,
  loading,
  isAdmin,
  onAddOrder,
  onEditOrder,
  onDeleteOrder,
  onTogglePayment,
}: OrdersSectionPageProps) {
  const isNonZipper = hoodieType === 'NON_ZIPPER';

  return (
    <OrdersTable
      title={isNonZipper ? 'Non-Zipper Hoodie Orders' : 'Zipper Hoodie Orders'}
      subtitle={
        isNonZipper
          ? 'Unit price: ৳670 per hoodie · Heavyweight pullover fleece edition.'
          : 'Unit price: ৳720 per hoodie · Heavyweight full-zipper edition.'
      }
      hoodieType={hoodieType}
      orders={orders}
      loading={loading}
      isAdmin={isAdmin}
      onAddOrder={() => onAddOrder(hoodieType)}
      onEditOrder={onEditOrder}
      onDeleteOrder={onDeleteOrder}
      onTogglePayment={onTogglePayment}
    />
  );
}
