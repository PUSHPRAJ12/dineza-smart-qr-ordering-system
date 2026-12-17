import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BellRing,
  Check,
  ChefHat,
  Clock,
  Flame,
  Utensils,
  X,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, EmptyState } from '../../components';
import { EASE_SMOOTH } from '../../components/motion/MotionPrimitives';
import {
  advanceOrderStatusAsync,
  fetchOrders,
  upsertOrderFromSocket,
} from '../../redux/slices/orderSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { getSocket } from '../../services/socket';

const COLUMNS = [
  {
    key: 'placed',
    title: 'New Orders',
    badge: 'primary',
    accent: 'border-t-brand-500',
    icon: Clock,
    actionLabel: 'Start Preparing',
  },
  {
    key: 'preparing',
    title: 'In Preparation',
    badge: 'warning',
    accent: 'border-t-saffron-600',
    icon: Flame,
    actionLabel: 'Mark Ready',
  },
  {
    key: 'ready',
    title: 'Ready to Serve',
    badge: 'success',
    accent: 'border-t-basil-600',
    icon: Utensils,
    actionLabel: 'Mark Served',
  },
  {
    key: 'served',
    title: 'Completed',
    badge: 'neutral',
    accent: 'border-t-espresso-400',
    icon: Check,
    actionLabel: null,
  },
];

const getElapsedMinutes = (createdAt) => {
  if (!createdAt) return null;
  const diff = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  return diff >= 0 ? diff : 0;
};

const playKitchenChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.3);
    });
  } catch {
    // Ignore autoplay restriction if user has not interacted yet
  }
};

const normalizeIncoming = (doc) => ({
  id: doc.orderCode || doc.id || doc._id,
  _id: doc._id,
  tableNumber: doc.tableNumber,
  customerName: doc.customerName || 'Guest',
  status: doc.status || 'placed',
  createdAt: doc.createdAt || new Date().toISOString(),
  items: doc.items || [],
});

export function KitchenBoardPage() {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.orders);
  const ordersStatus = useSelector((state) => state.orders.status);
  const token = useSelector((state) => state.auth.token);

  const [incomingQueue, setIncomingQueue] = useState([]);
  const seenOrderIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  // Seed seen IDs once initial fetch completes so historical orders do not pop up on reload
  useEffect(() => {
    if (!initializedRef.current && (orders.length > 0 || ordersStatus === 'succeeded')) {
      orders.forEach((o) => seenOrderIdsRef.current.add(o.id));
      initializedRef.current = true;
    }
  }, [orders, ordersStatus]);

  // Enqueue any newly arrived 'placed' order detected via socket or background refresh
  useEffect(() => {
    if (!initializedRef.current) return;

    const newlyDetected = orders.filter(
      (o) => o.status === 'placed' && !seenOrderIdsRef.current.has(o.id)
    );
    if (newlyDetected.length > 0) {
      newlyDetected.forEach((o) => seenOrderIdsRef.current.add(o.id));
      setIncomingQueue((prev) => [
        ...prev,
        ...newlyDetected.filter((n) => !prev.some((p) => p.id === n.id)),
      ]);
      playKitchenChime();
    }
  }, [orders]);

  // Direct Socket.IO listener for instant kitchen pop-up + 8s fallback refresh
  useEffect(() => {
    const socket = getSocket(token);

    const handleOrderCreated = (rawOrder) => {
      if (!rawOrder) return;
      dispatch(upsertOrderFromSocket(rawOrder));
      const order = normalizeIncoming(rawOrder);
      if (seenOrderIdsRef.current.has(order.id)) return;
      seenOrderIdsRef.current.add(order.id);
      initializedRef.current = true;
      setIncomingQueue((prev) =>
        prev.some((item) => item.id === order.id) ? prev : [...prev, order]
      );
      playKitchenChime();
    };

    socket.on('order:created', handleOrderCreated);
    const interval = setInterval(() => {
      dispatch(fetchOrders());
    }, 8000);

    return () => {
      socket.off('order:created', handleOrderCreated);
      clearInterval(interval);
    };
  }, [token, dispatch]);

  const activePopup = incomingQueue[0] || null;

  const dismissPopup = () => {
    setIncomingQueue((prev) => prev.slice(1));
  };

  const acceptAndStart = () => {
    if (!activePopup) return;
    dispatch(advanceOrderStatusAsync(activePopup.id));
    dispatch(showToast(`Started preparing ${activePopup.id} (Table ${activePopup.tableNumber})`));
    dismissPopup();
  };

  return (
    <>
      {orders.length === 0 ? (
        <div className="max-w-2xl mx-auto my-8">
          <EmptyState
            icon={ChefHat}
            title="No Kitchen Tickets Yet"
            description="Orders placed from the Customer Website will appear here automatically."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start animate-fade-in">
          {COLUMNS.map((col) => {
            const Icon = col.icon;
            const columnOrders = orders.filter((o) => o.status === col.key);

            return (
              <section
                key={col.key}
                className="rounded-2xl bg-cream-100/80 border border-sand-200 p-4 flex flex-col gap-3.5"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-sand-200">
                  <div className="flex items-center gap-2">
                    <Icon size={17} className="text-brand-500" />
                    <h3 className="text-sm font-extrabold text-espresso-900">{col.title}</h3>
                  </div>
                  <Badge variant={col.badge}>{columnOrders.length}</Badge>
                </div>

                {columnOrders.length === 0 ? (
                  <p className="text-xs text-espresso-600 py-8 text-center">No tickets in queue</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    <AnimatePresence initial={false}>
                      {columnOrders.map((order) => {
                        const elapsed = getElapsedMinutes(order.createdAt);
                        const isDelayed =
                          (order.status === 'placed' || order.status === 'preparing') &&
                          elapsed !== null &&
                          elapsed >= 15;
                        const timeLabel = order.createdAt
                          ? new Date(order.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Now';

                        return (
                          <motion.div
                            key={order.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                          >
                            <Card
                              interactive
                              className={`border-t-4 ${col.accent} ${
                                isDelayed ? 'ring-2 ring-saffron-600/40' : ''
                              }`}
                            >
                              <CardBody className="p-4 flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-heading font-extrabold text-base text-espresso-900">
                                    {order.id}
                                  </span>
                                  <Badge variant="primary">Table {order.tableNumber}</Badge>
                                </div>

                                <div className="flex items-center justify-between text-xs text-espresso-600">
                                  <span>
                                    {order.customerName} &bull; {timeLabel}
                                  </span>
                                  {elapsed !== null && (
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold ${
                                        isDelayed ? 'text-crimson-600' : 'text-espresso-600'
                                      }`}
                                    >
                                      {isDelayed && <AlertTriangle size={12} />}
                                      {elapsed}m ago
                                    </span>
                                  )}
                                </div>

                                <ul className="flex flex-col gap-2.5 border-t border-sand-200 pt-3">
                                  {order.items.map((item, idx) => (
                                    <li
                                      key={item.cartKey || `${item.name}-${idx}`}
                                      className="text-xs text-espresso-900"
                                    >
                                      <div className="font-bold text-sm">
                                        <span className="text-brand-500 font-extrabold mr-1.5 tabular-nums">
                                          {item.quantity}x
                                        </span>
                                        {item.name}
                                      </div>
                                      {(item.selectedSize?.label || item.spiceLevel) && (
                                        <div className="text-[11px] text-espresso-600 mt-0.5">
                                          {[item.selectedSize?.label, item.spiceLevel]
                                            .filter(Boolean)
                                            .join(' • ')}
                                        </div>
                                      )}
                                      {item.selectedAddons?.length > 0 && (
                                        <div className="text-[11px] text-espresso-600 mt-0.5">
                                          + {item.selectedAddons.map((a) => a.label).join(', ')}
                                        </div>
                                      )}
                                      {item.notes && (
                                        <div className="mt-1 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-500/20 text-[11px] font-semibold text-brand-600">
                                          Note: {item.notes}
                                        </div>
                                      )}
                                    </li>
                                  ))}
                                </ul>

                                {col.actionLabel && (
                                  <Button
                                    size="sm"
                                    className="w-full mt-1"
                                    onClick={() => {
                                      dispatch(advanceOrderStatusAsync(order.id));
                                      dispatch(showToast(`Ticket ${order.id} moved forward`));
                                    }}
                                  >
                                    {col.actionLabel}
                                  </Button>
                                )}
                              </CardBody>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Centered Kitchen New Order Alert Box */}
      <AnimatePresence>
        {activePopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-espresso-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="New Kitchen Order Alert"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.26, ease: EASE_SMOOTH }}
              className="w-full max-w-lg rounded-3xl bg-white border-2 border-brand-500 shadow-[0_24px_60px_rgba(28,25,23,0.38)] overflow-hidden"
            >
              <div className="bg-brand-500 text-white px-5 py-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center animate-pulse shrink-0">
                    <BellRing size={20} />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white/85">
                      New Kitchen Order
                    </div>
                    <div className="font-heading font-extrabold text-lg leading-tight">
                      {activePopup.id} &bull; Table {activePopup.tableNumber}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {incomingQueue.length > 1 && (
                    <span className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold">
                      +{incomingQueue.length - 1} waiting
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={dismissPopup}
                    className="p-1.5 rounded-xl hover:bg-white/20 transition-colors cursor-pointer"
                    aria-label="Dismiss new order alert"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between text-xs text-espresso-600 bg-cream-50 border border-sand-200 rounded-xl px-3.5 py-2.5">
                  <span>
                    Guest: <strong className="text-espresso-900">{activePopup.customerName}</strong>
                  </span>
                  <span>
                    {activePopup.items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0)} items
                    &bull; Just now
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-sand-200 border border-sand-200 rounded-2xl px-4 bg-white">
                  {activePopup.items.map((item, idx) => (
                    <div key={`${item.name}-${idx}`} className="py-3 flex flex-col gap-1">
                      <div className="text-sm font-extrabold text-espresso-900">
                        <span className="text-brand-500 mr-2 tabular-nums">{item.quantity}x</span>
                        {item.name}
                      </div>
                      {(item.selectedSize?.label || item.spiceLevel) && (
                        <div className="text-xs text-espresso-600">
                          {[item.selectedSize?.label, item.spiceLevel].filter(Boolean).join(' • ')}
                        </div>
                      )}
                      {item.selectedAddons?.length > 0 && (
                        <div className="text-xs text-espresso-600">
                          + {item.selectedAddons.map((a) => a.label).join(', ')}
                        </div>
                      )}
                      {item.notes && (
                        <div className="mt-1 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-500/20 text-xs font-semibold text-brand-600">
                          Note: {item.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <Button variant="outline" onClick={dismissPopup} className="sm:w-1/3">
                    Dismiss
                  </Button>
                  <Button onClick={acceptAndStart} className="sm:flex-1">
                    <Flame size={16} />
                    Accept &amp; Start Preparing
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
