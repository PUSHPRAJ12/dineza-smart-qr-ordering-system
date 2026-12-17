import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Banknote,
  CheckCircle2,
  ExternalLink,
  MessageSquareHeart,
  Receipt,
  Smartphone,
  Star,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, CardHeader, Loader } from '../../components';
import { showToast } from '../../redux/slices/uiSlice';
import { feedbackService } from '../../services/feedbackService';
import { sessionService } from '../../services/sessionService';
import { getSocket } from '../../services/socket';
import { formatCurrency } from '../../utils/formatters';

export default function BillingManagementPage() {
  const dispatch = useDispatch();
  const [sessions, setSessions] = useState([]);
  const [feedbackData, setFeedbackData] = useState({ items: [], avgRating: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sessRes, fbRes] = await Promise.all([
        sessionService.list(),
        feedbackService.list(),
      ]);
      setSessions(sessRes.data || []);
      setFeedbackData(fbRes.data || { items: [], avgRating: 0, count: 0 });
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    const token = sessionStorage.getItem('tabletap_token');
    const socket = getSocket(token);
    const refresh = () => loadAll();
    socket.on('session:started', refresh);
    socket.on('bill:requested', refresh);
    socket.on('bill:generated', refresh);
    socket.on('payment:initiated', refresh);
    socket.on('payment:completed', refresh);
    socket.on('session:closed', refresh);
    return () => {
      socket.off('session:started', refresh);
      socket.off('bill:requested', refresh);
      socket.off('bill:generated', refresh);
      socket.off('payment:initiated', refresh);
      socket.off('payment:completed', refresh);
      socket.off('session:closed', refresh);
    };
  }, []);

  const stats = useMemo(() => {
    const active = sessions.filter((s) => s.status !== 'closed').length;
    const billRequests = sessions.filter((s) => s.status === 'bill_requested').length;
    const cashCollected = sessions
      .filter((s) => s.paymentStatus === 'paid' && s.paymentMethod === 'cash')
      .reduce((sum, s) => sum + (s.billing?.grandTotal || 0), 0);
    const upiCollected = sessions
      .filter((s) => s.paymentStatus === 'paid' && s.paymentMethod === 'upi')
      .reduce((sum, s) => sum + (s.billing?.grandTotal || 0), 0);
    return { active, billRequests, cashCollected, upiCollected };
  }, [sessions]);

  const filteredSessions = useMemo(
    () =>
      sessions.filter((s) =>
        statusFilter === 'all' ? true : s.status === statusFilter
      ),
    [sessions, statusFilter]
  );

  const handleAction = async (fn, successMsg) => {
    try {
      await fn();
      dispatch(showToast(successMsg));
      await loadAll();
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    }
  };

  if (loading) return <Loader label="Loading billing & sessions..." />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
          Billing &amp; Guest Feedback
        </h1>
        <p className="text-sm text-espresso-600 mt-1">
          Monitor active dining sessions, bill requests, Cash/UPI collections, and customer reviews.
        </p>
      </div>

      {/* Billing KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardBody className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase text-espresso-600">Active Sessions</div>
              <div className="text-2xl font-extrabold mt-1">{stats.active}</div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-500 grid place-items-center">
              <Receipt size={18} />
            </span>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase text-espresso-600">Bill Requests</div>
              <div className="text-2xl font-extrabold mt-1">{stats.billRequests}</div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-saffron-50 text-saffron-600 grid place-items-center">
              <Receipt size={18} />
            </span>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase text-espresso-600">Cash Collected</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">
                {formatCurrency(stats.cashCollected)}
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-basil-50 text-basil-600 grid place-items-center">
              <Banknote size={18} />
            </span>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase text-espresso-600">UPI Collected</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">
                {formatCurrency(stats.upiCollected)}
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-cream-100 text-espresso-900 grid place-items-center">
              <Smartphone size={18} />
            </span>
          </CardBody>
        </Card>
      </div>

      {/* Sessions List */}
      <Card>
        <CardHeader className="flex-wrap">
          <strong>Dining Sessions ({filteredSessions.length})</strong>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'active', 'bill_requested', 'bill_generated', 'payment_pending', 'paid', 'closed'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                    statusFilter === st
                      ? 'bg-brand-500 text-white'
                      : 'bg-cream-100 text-espresso-600'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              )
            )}
          </div>
        </CardHeader>
        <CardBody className="divide-y divide-sand-200 p-0">
          {filteredSessions.length === 0 ? (
            <p className="p-8 text-center text-sm text-espresso-600">No dining sessions found.</p>
          ) : (
            filteredSessions.map((s) => (
              <div
                key={s._id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-espresso-900">{s.sessionCode}</span>
                    <Badge variant="primary">Table {s.tableNumber}</Badge>
                    <Badge variant={s.paymentStatus === 'paid' ? 'success' : 'warning'}>
                      {s.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    {s.invoiceNumber && <Badge variant="neutral">{s.invoiceNumber}</Badge>}
                  </div>
                  <p className="text-xs text-espresso-600">
                    Guest: {s.customerName} &bull; {s.orders?.length || 0} orders &bull; Payment:{' '}
                    {s.paymentMethod ? s.paymentMethod.toUpperCase() : 'Pending'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-extrabold tabular-nums text-espresso-900 mr-2">
                    {formatCurrency(s.billing?.grandTotal || 0)}
                  </span>
                  <Link
                    to={`/bill/${s._id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-sand-200 text-xs font-semibold text-espresso-900 hover:bg-cream-100"
                  >
                    <ExternalLink size={13} /> Invoice
                  </Link>
                  {['active', 'bill_requested'].includes(s.status) && (s.orders?.length || 0) > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleAction(
                          () => sessionService.generateBill(s._id),
                          `Invoice generated for Table ${s.tableNumber}`
                        )
                      }
                    >
                      Generate Bill
                    </Button>
                  )}
                  {s.paymentStatus !== 'paid' && (s.billing?.grandTotal || 0) > 0 && (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleAction(
                          () =>
                            sessionService.payment(s._id, {
                              method: 'cash',
                              action: 'confirm_cash',
                            }),
                          `Cash payment confirmed for Table ${s.tableNumber}`
                        )
                      }
                    >
                      <CheckCircle2 size={14} /> Confirm Cash
                    </Button>
                  )}
                  {s.paymentStatus === 'paid' && s.status !== 'closed' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleAction(
                          () => sessionService.close(s._id),
                          `Session ${s.sessionCode} closed`
                        )
                      }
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

      {/* Customer Feedback Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquareHeart size={18} className="text-brand-500" />
            <strong>Customer Feedback ({feedbackData.count})</strong>
          </div>
          <Badge variant="primary">
            <Star size={12} className="fill-saffron-600 text-saffron-600" />
            Avg {feedbackData.avgRating || 0} / 5
          </Badge>
        </CardHeader>
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbackData.items.length === 0 ? (
            <p className="text-sm text-espresso-600 col-span-full text-center py-4">
              No guest feedback submitted yet.
            </p>
          ) : (
            feedbackData.items.slice(0, 8).map((fb) => (
              <div
                key={fb._id}
                className="p-4 rounded-2xl border border-sand-200 bg-cream-50/70 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-espresso-900">
                    {fb.customerName} {fb.tableNumber ? `• Table ${fb.tableNumber}` : ''}
                  </span>
                  <Badge variant="warning">★ {fb.rating}/5</Badge>
                </div>
                <div className="text-[11px] text-espresso-600">
                  Food: {fb.foodRating}/5 &bull; Service: {fb.serviceRating}/5
                </div>
                {fb.comment && <p className="text-xs text-espresso-900 mt-1">{fb.comment}</p>}
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}
