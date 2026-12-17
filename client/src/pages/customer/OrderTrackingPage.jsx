import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Clock, MessageSquareHeart, Receipt, UtensilsCrossed } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  FoodImage,
  StatusBadge,
} from '../../components';
import { FeedbackModal } from '../../components/customer/FeedbackModal';
import { OrderTimeline } from '../../components/customer/OrderTimeline';
import { fetchOrders } from '../../redux/slices/orderSlice';
import { getSocket } from '../../services/socket';
import { formatCurrency } from '../../utils/formatters';

export function OrderTrackingPage() {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const orders = useSelector((state) => state.orders.orders);
  const latestOrderId = useSelector((state) => state.orders.latestOrderId);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const activeOrder =
    orders.find((o) => o.id === orderId) ||
    orders.find((o) => o.id === latestOrderId) ||
    orders[0];

  // Keep order status synced in real time via table Socket.IO room + lightweight refresh while preparing
  useEffect(() => {
    if (!activeOrder?.tableNumber) return undefined;
    const socket = getSocket(null);
    socket.emit('join:table', activeOrder.tableNumber);

    if (activeOrder.status === 'served') return undefined;
    const interval = setInterval(() => {
      dispatch(fetchOrders());
    }, 6000);
    return () => clearInterval(interval);
  }, [activeOrder?.tableNumber, activeOrder?.status, dispatch]);

  if (!activeOrder) {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title="No active orders yet"
        description="Place an order from the menu to track its preparation live."
        action={<Button onClick={() => navigate('/menu')}>Order Food</Button>}
      />
    );
  }

  const placedTime = activeOrder.createdAt
    ? new Date(activeOrder.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now';

  const canLeaveFeedback = activeOrder.paymentStatus === 'paid' || activeOrder.status === 'served';

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 animate-fade-in">
      {/* Clean Order Header (No extra clutter while preparing) */}
      <Card>
        <CardBody className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
                Order {activeOrder.id}
              </h1>
              <StatusBadge status={activeOrder.status} />
              <Badge variant="neutral">Table {activeOrder.tableNumber}</Badge>
            </div>
            <p className="text-sm text-espresso-600">
              Placed at {placedTime} &bull; Est. {activeOrder.estimatedMinutes || 15} mins
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeOrder.sessionId && (
              <Link
                to={`/bill/${activeOrder.sessionId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sand-200 bg-white text-xs sm:text-sm font-semibold text-espresso-900 hover:bg-cream-100 transition-colors"
              >
                <Receipt size={15} className="text-brand-500" />
                View Bill
              </Link>
            )}
            <Button size="sm" onClick={() => navigate('/menu')} className="group">
              Order More
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Live Kitchen Status Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock size={17} className="text-brand-500" />
            <strong className="text-base">Live Kitchen Status</strong>
          </div>
          <Badge variant="primary">Auto-Updating</Badge>
        </CardHeader>
        <CardBody>
          <OrderTimeline currentStatus={activeOrder.status} />
        </CardBody>
      </Card>

      {/* Clean Ordered Items Summary */}
      <Card>
        <CardHeader>
          <strong>Your Items ({activeOrder.items.length})</strong>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          {activeOrder.items.map((item) => (
            <div
              key={item.cartKey}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-sand-200 bg-cream-50/60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FoodImage
                  dish={{ name: item.name, icon: item.icon }}
                  className="w-12 h-12 rounded-xl shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-espresso-900 truncate">
                    {item.quantity}x {item.name}
                  </div>
                </div>
              </div>
              <span className="text-sm font-extrabold tabular-nums text-espresso-900 shrink-0">
                {formatCurrency(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}

          <div className="pt-3 mt-1 border-t border-sand-200 flex justify-between font-extrabold text-base text-espresso-900">
            <span>Total Paid</span>
            <span className="tabular-nums">{formatCurrency(activeOrder.totals?.total)}</span>
          </div>
        </CardBody>
      </Card>

      {/* Post-Payment Feedback Card */}
      {canLeaveFeedback && (
        <Card className="border-brand-500/25 bg-brand-50/40">
          <CardBody className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-brand-500 text-white grid place-items-center shrink-0">
                <MessageSquareHeart size={18} />
              </span>
              <div>
                <div className="text-sm font-bold text-espresso-900">
                  How was your dining experience?
                </div>
                <p className="text-xs text-espresso-600">
                  Share a quick rating and comment for our kitchen &amp; service team.
                </p>
              </div>
            </div>
            <Button size="sm" onClick={() => setFeedbackOpen(true)}>
              Give Feedback
            </Button>
          </CardBody>
        </Card>
      )}

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        sessionId={activeOrder.sessionId}
        orderCode={activeOrder.id}
        tableNumber={activeOrder.tableNumber}
        customerName={activeOrder.customerName}
      />
    </div>
  );
}
