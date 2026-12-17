import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  LogOut,
  Receipt,
  Utensils,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, CardHeader, DinezaLogo, EmptyState, StatusBadge } from '../../components';
import { logout } from '../../redux/slices/authSlice';
import { advanceOrderStatusAsync } from '../../redux/slices/orderSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { sessionService } from '../../services/sessionService';
import { getSocket } from '../../services/socket';
import { tableService } from '../../services/tableService';
import { waiterCallService } from '../../services/waiterCallService';
import { formatCurrency } from '../../utils/formatters';

export function WaiterDashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const orders = useSelector((state) => state.orders.orders);

  const [tables, setTables] = useState([]);
  const [calls, setCalls] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);

  const loadData = async () => {
    try {
      const [tablesRes, callsRes, sessRes] = await Promise.all([
        tableService.list(),
        waiterCallService.list(),
        sessionService.list(),
      ]);
      setTables(tablesRes.data || []);
      setCalls(callsRes.data || []);
      setSessions((sessRes.data || []).filter((s) => s.status !== 'closed'));
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    const socket = getSocket(token);

    const upsertCall = (call) => {
      setCalls((prev) => {
        const idx = prev.findIndex((c) => c._id === call._id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = call;
          return next;
        }
        return [call, ...prev];
      });
    };

    const handleNewCall = (call) => {
      upsertCall(call);
      dispatch(showToast(`Table ${call.tableNumber}: ${call.requestType}`));
    };

    socket.on('waiter-call:created', handleNewCall);
    socket.on('waiter-call:assigned', handleNewCall);
    socket.on('waiter-call:accepted', upsertCall);
    socket.on('waiter-call:completed', upsertCall);
    socket.on('waiter-call:cancelled', upsertCall);
    socket.on('bill:requested', () => {
      loadData();
      dispatch(showToast('A table requested the final bill!'));
    });
    socket.on('payment:initiated', loadData);
    socket.on('payment:completed', loadData);
    socket.on('session:closed', loadData);

    return () => {
      socket.off('waiter-call:created', handleNewCall);
      socket.off('waiter-call:assigned', handleNewCall);
      socket.off('waiter-call:accepted', upsertCall);
      socket.off('waiter-call:completed', upsertCall);
      socket.off('waiter-call:cancelled', upsertCall);
      socket.off('bill:requested');
      socket.off('payment:initiated', loadData);
      socket.off('payment:completed', loadData);
      socket.off('session:closed', loadData);
    };
  }, [token, dispatch]);

  const pendingCalls = calls.filter((c) => c.status === 'pending' || c.status === 'accepted');
  const unreadCount = calls.filter((c) => c.status === 'pending').length;
  const readyOrders = orders.filter((o) => o.status === 'ready');
  const activeOrders = orders.filter((o) => o.status !== 'served');

  const handleAccept = async (id) => {
    try {
      const res = await waiterCallService.accept(id);
      setCalls((prev) => prev.map((c) => (c._id === id ? res.data : c)));
      dispatch(showToast('Waiter call accepted'));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    }
  };

  const handleComplete = async (id) => {
    try {
      const res = await waiterCallService.complete(id);
      setCalls((prev) => prev.map((c) => (c._id === id ? res.data : c)));
      dispatch(showToast('Waiter call completed'));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-cream-50 text-espresso-900 flex flex-col">
      <header className="sticky top-0 z-30 h-16 sm:h-17 bg-white/95 backdrop-blur-md border-b border-sand-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link to="/" aria-label="DINEZA Home" className="inline-flex items-center shrink-0">
            <DinezaLogo size="sm" compactOnMobile />
          </Link>
          <span className="h-6 w-px bg-sand-200 hidden sm:inline-block" />
          <div className="hidden xs:block sm:block min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-espresso-900 truncate">Waiter Console</h1>
            <p className="text-xs text-espresso-600 truncate">{user?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative">
          <button
            type="button"
            onClick={() => setBellOpen((v) => !v)}
            className="relative p-2.5 rounded-xl border border-sand-200 bg-cream-50 hover:bg-cream-100 cursor-pointer"
            aria-label="Waiter notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-500 text-white text-[11px] font-bold grid place-items-center">
                {unreadCount}
              </span>
            )}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
          >
            <LogOut size={14} /> Logout
          </Button>

          {bellOpen && (
            <div className="absolute right-0 top-13 w-80 sm:w-96 bg-white border border-sand-200 rounded-2xl shadow-xl p-4 z-40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <strong className="text-sm">Call Waiter Notifications</strong>
                <Badge variant="primary">{unreadCount} Pending</Badge>
              </div>
              {pendingCalls.length === 0 ? (
                <p className="text-xs text-espresso-600 py-4 text-center">No active calls</p>
              ) : (
                <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                  {pendingCalls.map((call) => (
                    <div key={call._id} className="p-3 rounded-xl bg-cream-50 border border-sand-200 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">Table {call.tableNumber}</span>
                        <Badge variant={call.status === 'pending' ? 'primary' : 'warning'}>
                          {call.status}
                        </Badge>
                      </div>
                      <div className="text-xs font-semibold text-espresso-900">{call.requestType}</div>
                      {call.message && <p className="text-xs text-espresso-600">{call.message}</p>}
                      <div className="flex gap-2">
                        {call.status === 'pending' && (
                          <Button size="sm" onClick={() => handleAccept(call._id)}>
                            Accept
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => handleComplete(call._id)}>
                          Complete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto p-4 sm:p-6 lg:px-10 flex flex-col gap-6">
        {/* Call Waiter Requests */}
        <Card>
          <CardHeader>
            <strong>Active Call Waiter Requests ({pendingCalls.length})</strong>
            <Badge variant="primary">{unreadCount} Pending</Badge>
          </CardHeader>
          <CardBody>
            {pendingCalls.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="All caught up"
                description="No pending table assistance requests right now."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingCalls.map((call) => (
                  <div
                    key={call._id}
                    className="p-4 rounded-2xl border border-sand-200 bg-cream-50/70 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-extrabold text-base">
                        Table {call.tableNumber}
                      </span>
                      <Badge variant={call.status === 'pending' ? 'primary' : 'warning'}>
                        {call.status}
                      </Badge>
                    </div>
                    <div className="text-sm font-bold text-espresso-900">{call.requestType}</div>
                    {call.message && <p className="text-xs text-espresso-600">{call.message}</p>}
                    <div className="text-[11px] text-espresso-400 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(call.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    <div className="flex gap-2 pt-1">
                      {call.status === 'pending' && (
                        <Button size="sm" className="flex-1" onClick={() => handleAccept(call._id)}>
                          Accept
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleComplete(call._id)}
                      >
                        <Check size={14} /> Complete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Ready to Serve Orders + Assigned Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
          <Card>
            <CardHeader>
              <strong>Orders Ready to Serve ({readyOrders.length})</strong>
              <Badge variant="success">{activeOrders.length} Active</Badge>
            </CardHeader>
            <CardBody className="flex flex-col gap-3">
              {readyOrders.length === 0 ? (
                <p className="text-sm text-espresso-600 py-6 text-center">
                  No orders waiting to be served right now.
                </p>
              ) : (
                readyOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl border border-sand-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-espresso-900">{order.id}</span>
                        <Badge variant="primary">Table {order.tableNumber}</Badge>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="text-xs text-espresso-600 mt-1">
                        {order.customerName} &bull; {formatCurrency(order.totals?.total)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        dispatch(advanceOrderStatusAsync(order.id));
                        dispatch(showToast(`Order ${order.id} marked served`));
                      }}
                    >
                      <Utensils size={14} /> Mark Served
                    </Button>
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <strong>Assigned Tables ({tables.length})</strong>
            </CardHeader>
            <CardBody className="grid grid-cols-2 gap-3">
              {tables.map((t) => (
                <div
                  key={t._id}
                  className="p-3 rounded-xl border border-sand-200 bg-cream-50 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm">{t.tableNumber}</div>
                    <div className="text-[11px] text-espresso-600">{t.area}</div>
                  </div>
                  <Badge variant={t.status === 'active' ? 'success' : 'neutral'}>{t.status}</Badge>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        {/* Waiter Billing Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Receipt size={17} className="text-brand-500" />
              <strong>Table Billing &amp; Sessions ({sessions.length})</strong>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col gap-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-espresso-600 py-4 text-center">
                No active dining sessions right now.
              </p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s._id}
                  className="p-4 rounded-2xl border border-sand-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{s.sessionCode}</span>
                      <Badge variant="primary">Table {s.tableNumber}</Badge>
                      <Badge variant={s.paymentStatus === 'paid' ? 'success' : 'warning'}>
                        {s.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-espresso-600 mt-1">
                      {s.customerName} &bull; {s.orders?.length || 0} orders &bull;{' '}
                      {formatCurrency(s.billing?.grandTotal || 0)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/bill/${s._id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-sand-200 text-xs font-semibold hover:bg-cream-100"
                    >
                      <ExternalLink size={13} /> Bill
                    </Link>
                    {['active', 'bill_requested'].includes(s.status) && (s.orders?.length || 0) > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await sessionService.generateBill(s._id);
                          dispatch(showToast(`Bill generated for Table ${s.tableNumber}`));
                          loadData();
                        }}
                      >
                        Generate Bill
                      </Button>
                    )}
                    {s.paymentStatus !== 'paid' && (s.billing?.grandTotal || 0) > 0 && (
                      <Button
                        size="sm"
                        onClick={async () => {
                          await sessionService.payment(s._id, {
                            method: 'cash',
                            action: 'confirm_cash',
                          });
                          dispatch(showToast(`Cash confirmed for Table ${s.tableNumber}`));
                          loadData();
                        }}
                      >
                        <Banknote size={14} /> Confirm Cash
                      </Button>
                    )}
                    {s.paymentStatus === 'paid' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await sessionService.close(s._id);
                          dispatch(showToast(`Table ${s.tableNumber} session closed`));
                          loadData();
                        }}
                      >
                        Close Session
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </main>
    </div>
  );
}
