import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  ChefHat,
  ClipboardList,
  IndianRupee,
  QrCode,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, CardHeader, StatusBadge } from '../../components';
import {
  AnimatedNumber,
  EASE_SMOOTH,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../../components/motion/MotionPrimitives';
import { advanceOrderStatusAsync } from '../../redux/slices/orderSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { tableService } from '../../services/tableService';
import { formatCurrency } from '../../utils/formatters';

export function AdminDashboardPage() {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.orders);
  const products = useSelector((state) => state.menu.products);
  const categories = useSelector((state) => state.menu.categories);
  const [tables, setTables] = useState([]);
  const [hoveredBar, setHoveredBar] = useState(null);

  useEffect(() => {
    tableService
      .list()
      .then((res) => setTables(res.data || []))
      .catch(() => {});
  }, []);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.totals?.total || 0), 0),
    [orders]
  );
  const activeOrdersCount = orders.filter((o) => o.status !== 'served').length;
  const activeDishesCount = products.filter((p) => p.isAvailable !== false).length;
  const activeTablesCount = tables.filter((t) => t.status === 'active').length;

  const statusBreakdown = useMemo(() => {
    const counts = { placed: 0, preparing: 0, ready: 0, served: 0 };
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1;
    });
    return counts;
  }, [orders]);

  // Real revenue chart from actual orders (most recent 8 orders)
  const orderChartBars = useMemo(() => {
    return [...orders]
      .slice(0, 8)
      .reverse()
      .map((o) => ({
        id: o.id,
        label: o.tableNumber,
        amount: o.totals?.total || 0,
        status: o.status,
      }));
  }, [orders]);

  const maxOrderAmount = Math.max(...orderChartBars.map((b) => b.amount), 1);

  // Real popular dishes computed from actual orders
  const topDishes = useMemo(() => {
    const map = {};
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        if (!map[item.name]) {
          map[item.name] = { name: item.name, icon: item.icon || '🍽️', count: 0, revenue: 0 };
        }
        map[item.name].count += item.quantity;
        map[item.name].revenue += item.unitPrice * item.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [orders]);

  // Real category dish distribution
  const categoryStats = useMemo(() => {
    return categories
      .map((cat) => {
        const count = products.filter(
          (p) => (p.categoryId?._id || p.categoryId || p.category) === (cat._id || cat.slug || cat.id)
        ).length;
        return { name: cat.name, emoji: cat.emoji || '🍽️', count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [categories, products]);

  return (
    <div className="flex flex-col gap-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500 mb-1">
            <BarChart3 size={14} />
            Live Operations &amp; Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
            Dashboard Overview
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/menu"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-semibold shadow-[0_4px_14px_rgba(232,93,42,0.28)] hover:bg-brand-600 hover:-translate-y-0.5 transition-all"
          >
            <UtensilsCrossed size={15} />
            Manage Menu
          </Link>
          <Link
            to="/kitchen"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sand-200 bg-white text-sm font-semibold text-espresso-900 hover:bg-cream-100 hover:-translate-y-0.5 transition-all"
          >
            <ChefHat size={15} />
            Kitchen Display
          </Link>
        </div>
      </div>

      {/* 4 Premium KPI Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StaggerItem>
          <Card interactive className="bg-gradient-to-br from-white to-brand-50/35">
            <CardBody className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-600">
                  Total Revenue
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-espresso-900 tabular-nums mt-1.5">
                  <AnimatedNumber value={totalRevenue} formatter={formatCurrency} />
                </p>
                <p className="text-xs text-espresso-600 mt-1.5">
                  Across {orders.length} recorded orders
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-500 grid place-items-center shrink-0">
                <IndianRupee size={20} />
              </span>
            </CardBody>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card interactive className="bg-gradient-to-br from-white to-saffron-50/35">
            <CardBody className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-600">
                  Active Orders
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-espresso-900 tabular-nums mt-1.5">
                  <AnimatedNumber value={activeOrdersCount} />
                </p>
                <p className="text-xs text-espresso-600 mt-1.5">
                  {statusBreakdown.preparing} preparing &bull; {statusBreakdown.ready} ready
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-saffron-50 text-saffron-600 grid place-items-center shrink-0">
                <ClipboardList size={20} />
              </span>
            </CardBody>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card interactive className="bg-gradient-to-br from-white to-basil-50/35">
            <CardBody className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-600">
                  Menu Dishes
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-espresso-900 tabular-nums mt-1.5">
                  <AnimatedNumber value={activeDishesCount} />
                  <span className="text-sm font-semibold text-espresso-400">/{products.length}</span>
                </p>
                <p className="text-xs text-espresso-600 mt-1.5">
                  {categories.length} active categories
                </p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-basil-50 text-basil-600 grid place-items-center shrink-0">
                <UtensilsCrossed size={20} />
              </span>
            </CardBody>
          </Card>
        </StaggerItem>

        <StaggerItem>
          <Card interactive className="bg-gradient-to-br from-white to-cream-100/60">
            <CardBody className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-600">
                  Active Tables
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-espresso-900 tabular-nums mt-1.5">
                  <AnimatedNumber value={activeTablesCount} />
                  <span className="text-sm font-semibold text-espresso-400">/{tables.length || 0}</span>
                </p>
                <p className="text-xs text-espresso-600 mt-1.5">QR ordering enabled</p>
              </div>
              <span className="w-11 h-11 rounded-2xl bg-cream-100 text-espresso-900 grid place-items-center shrink-0">
                <QrCode size={20} />
              </span>
            </CardBody>
          </Card>
        </StaggerItem>
      </StaggerGrid>

      {/* Real-Data Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
        <Card>
          <CardHeader>
            <div>
              <strong className="text-base text-espresso-900">Revenue by Order</strong>
              <p className="text-xs text-espresso-600 mt-0.5">
                Actual order values from MongoDB (hover bars for breakdown)
              </p>
            </div>
            <Badge variant="primary">{orderChartBars.length} Orders</Badge>
          </CardHeader>
          <CardBody>
            {orderChartBars.length === 0 ? (
              <p className="text-sm text-espresso-600 py-10 text-center">
                No order data available yet.
              </p>
            ) : (
              <div className="h-52 flex items-end justify-between gap-2.5 pt-5 pb-1">
                {orderChartBars.map((bar, index) => {
                  const pct = Math.max(12, Math.round((bar.amount / maxOrderAmount) * 100));
                  const isHovered = hoveredBar === index;
                  return (
                    <div
                      key={bar.id}
                      onMouseEnter={() => setHoveredBar(index)}
                      onMouseLeave={() => setHoveredBar(null)}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                    >
                      <div
                        className={`text-[11px] font-bold tabular-nums transition-opacity ${
                          isHovered ? 'opacity-100 text-brand-500' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {formatCurrency(bar.amount)}
                      </div>
                      <div className="w-full max-w-12 bg-cream-100 rounded-xl h-36 flex items-end overflow-hidden p-1">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{ duration: 0.45, delay: index * 0.05, ease: EASE_SMOOTH }}
                          className={`w-full rounded-lg transition-colors duration-200 ${
                            isHovered ? 'bg-brand-600' : 'bg-brand-500/85'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-espresso-600 truncate max-w-full">
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <strong className="text-base text-espresso-900">Order Pipeline</strong>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-brand-500 hover:text-brand-600 inline-flex items-center gap-1 group"
            >
              Manage <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            {[
              { key: 'placed', label: 'Placed', color: 'bg-brand-500' },
              { key: 'preparing', label: 'Preparing', color: 'bg-saffron-600' },
              { key: 'ready', label: 'Ready to Serve', color: 'bg-basil-600' },
              { key: 'served', label: 'Served', color: 'bg-espresso-400' },
            ].map((stage) => {
              const count = statusBreakdown[stage.key];
              const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={stage.key} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-espresso-900">{stage.label}</span>
                    <span className="tabular-nums text-espresso-600">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-cream-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>

      {/* Popular Dishes + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <strong className="text-base text-espresso-900">Popular Dishes</strong>
            <Badge variant="neutral">By Quantity Sold</Badge>
          </CardHeader>
          <CardBody className="flex flex-col gap-3">
            {topDishes.length === 0 ? (
              <p className="text-sm text-espresso-600 py-4 text-center">No dish sales yet.</p>
            ) : (
              topDishes.map((dish) => (
                <div
                  key={dish.name}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-cream-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-cream-100 grid place-items-center text-lg shrink-0">
                      {dish.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-espresso-900 truncate">{dish.name}</div>
                      <div className="text-xs text-espresso-600 tabular-nums">
                        {formatCurrency(dish.revenue)} revenue
                      </div>
                    </div>
                  </div>
                  <Badge variant="primary">{dish.count} sold</Badge>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <strong className="text-base text-espresso-900">Category Performance</strong>
            <Badge variant="neutral">Menu Mix</Badge>
          </CardHeader>
          <CardBody className="flex flex-col gap-3.5">
            {categoryStats.map((cat) => {
              const pct = products.length ? Math.round((cat.count / products.length) * 100) : 0;
              return (
                <div key={cat.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-espresso-900">
                      {cat.emoji} {cat.name}
                    </span>
                    <span className="text-espresso-600 tabular-nums">{cat.count} dishes</span>
                  </div>
                  <div className="h-2 rounded-full bg-cream-100 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(8, pct)}%` }}
                      className="h-full rounded-full bg-brand-500 transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>

      {/* Recent Table Orders + Quick Management */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 items-start">
        <Card>
          <CardHeader>
            <strong className="text-base text-espresso-900">Recent Table Orders</strong>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-600 group"
            >
              View all <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </CardHeader>
          <CardBody className="divide-y divide-sand-200 p-0">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-cream-50/70 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-espresso-900">{order.id}</span>
                    <Badge variant="neutral">Table {order.tableNumber}</Badge>
                  </div>
                  <p className="text-xs text-espresso-600 mt-0.5">
                    {order.customerName} &bull; {order.items.length} item
                    {order.items.length === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="text-sm font-extrabold tabular-nums text-espresso-900">
                    {formatCurrency(order.totals?.total)}
                  </span>
                  {order.status !== 'served' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        dispatch(advanceOrderStatusAsync(order.id));
                        dispatch(showToast(`Order ${order.id} advanced`));
                      }}
                    >
                      Advance
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-espresso-600 px-1">
            Quick Management
          </h3>
          {[
            {
              to: '/admin/menu',
              icon: UtensilsCrossed,
              title: 'Products & Categories',
              desc: 'Add dishes, edit prices, toggle availability',
            },
            {
              to: '/admin/orders',
              icon: ClipboardList,
              title: 'Live Orders',
              desc: 'Filter & update real-time order statuses',
            },
            {
              to: '/admin/tables',
              icon: QrCode,
              title: 'Tables & QR Codes',
              desc: 'Manage floor seating & download QR standees',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="p-4 rounded-2xl bg-white border border-sand-200 hover:border-brand-500 hover:bg-brand-50/35 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-500 grid place-items-center shrink-0">
                    <Icon size={18} />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-espresso-900">{item.title}</div>
                    <div className="text-xs text-espresso-600 mt-0.5">{item.desc}</div>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-espresso-400 group-hover:text-brand-500 group-hover:translate-x-1 transition-all shrink-0"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
