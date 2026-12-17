import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Eye, Filter, Search } from 'lucide-react';
import { Badge, Button, Card, CardBody, Input, Modal, StatusBadge } from '../../components';
import { advanceOrderStatusAsync, setOrderStatusAsync } from '../../redux/slices/orderSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { formatCurrency } from '../../utils/formatters';

const FILTERS = ['all', 'placed', 'preparing', 'ready', 'served'];

export default function OrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.orders);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (
        q &&
        !o.id.toLowerCase().includes(q) &&
        !(o.customerName || '').toLowerCase().includes(q) &&
        !(o.tableNumber || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, filter, searchQuery]);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">Order Management</h1>
        <p className="text-sm text-espresso-600 mt-1">
          Search, inspect, and update live orders across all tables.
        </p>
      </div>

      <Card>
        <CardBody className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-600">
              <Filter size={15} /> Status:
            </span>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold capitalize cursor-pointer transition-all ${
                  filter === f
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'bg-cream-100 text-espresso-600 hover:text-espresso-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative md:w-64">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-espresso-400 pointer-events-none"
            />
            <Input
              placeholder="Search order ID, guest, table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="[&_input]:pl-10"
            />
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-col gap-4">
        {filteredOrders.map((order) => (
          <Card key={order.id} interactive>
            <CardBody className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-lg font-extrabold text-espresso-900">{order.id}</h3>
                  <StatusBadge status={order.status} />
                  <Badge variant="neutral">Table {order.tableNumber}</Badge>
                </div>
                <p className="text-xs text-espresso-600">
                  Guest: <strong className="text-espresso-900">{order.customerName}</strong> &bull;
                  Payment: {order.paymentMethod?.toUpperCase()}
                </p>
                <p className="text-sm text-espresso-900 mt-1">
                  {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <span className="text-lg font-extrabold text-brand-500 tabular-nums mr-2">
                  {formatCurrency(order.totals?.total)}
                </span>
                <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                  <Eye size={14} /> Details
                </Button>
                {order.status !== 'served' && (
                  <Button
                    size="sm"
                    onClick={() => {
                      dispatch(advanceOrderStatusAsync(order.id));
                      dispatch(showToast(`Order ${order.id} updated`));
                    }}
                    className="group"
                  >
                    Next Stage
                    <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>
        ))}

        {filteredOrders.length === 0 && (
          <Card>
            <CardBody className="py-12 text-center">
              <p className="font-bold text-lg text-espresso-900">No matching orders</p>
              <p className="text-sm text-espresso-600 mt-1">
                Try clearing your search or switching status filters.
              </p>
            </CardBody>
          </Card>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : 'Order Details'}
        footer={
          <Button variant="outline" onClick={() => setSelectedOrder(null)}>
            Close
          </Button>
        }
      >
        {selectedOrder && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-espresso-600">
                Table {selectedOrder.tableNumber} &bull; {selectedOrder.customerName}
              </span>
              <StatusBadge status={selectedOrder.status} />
            </div>

            <div className="divide-y divide-sand-200 border border-sand-200 rounded-xl px-4">
              {selectedOrder.items.map((item) => (
                <div key={item.cartKey} className="py-2.5 flex justify-between text-sm">
                  <span>
                    <strong>{item.quantity}x</strong> {item.name}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {['placed', 'preparing', 'ready', 'served'].map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={selectedOrder.status === status ? 'primary' : 'outline'}
                  onClick={() => {
                    dispatch(setOrderStatusAsync({ orderId: selectedOrder.id, status }));
                    dispatch(showToast(`Order ${selectedOrder.id} marked ${status}`));
                    setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
                  }}
                >
                  Mark {status}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
