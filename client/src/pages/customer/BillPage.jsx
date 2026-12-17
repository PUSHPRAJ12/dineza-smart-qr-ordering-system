import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Download,
  MessageSquareHeart,
  Printer,
  QrCode,
  Receipt,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, DinezaIcon, DinezaLogo, EmptyState, Loader } from '../../components';
import { FeedbackModal } from '../../components/customer/FeedbackModal';
import { showToast } from '../../redux/slices/uiSlice';
import { sessionService } from '../../services/sessionService';
import { getSocket } from '../../services/socket';
import { formatCurrency } from '../../utils/formatters';

export function BillPage() {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const qrToken = useSelector((state) => state.ui.qrToken);

  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [upiQrUrl, setUpiQrUrl] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const loadBill = async () => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (sessionId) {
        res = await sessionService.getBill(sessionId);
      } else if (activeTable && qrToken) {
        res = await sessionService.getActiveByTable(activeTable, qrToken);
      }
      setBillData(res?.data || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBill();
  }, [sessionId, activeTable, qrToken]);

  useEffect(() => {
    const tableNum = billData?.session?.tableNumber || activeTable;
    if (!tableNum) return undefined;
    const socket = getSocket(null);
    socket.emit('join:table', tableNum);

    const refreshFromSocket = () => loadBill();
    socket.on('order:added-to-session', refreshFromSocket);
    socket.on('bill:requested', refreshFromSocket);
    socket.on('bill:generated', refreshFromSocket);
    socket.on('payment:initiated', refreshFromSocket);
    socket.on('payment:completed', refreshFromSocket);
    socket.on('payment:failed', refreshFromSocket);
    socket.on('session:closed', refreshFromSocket);

    return () => {
      socket.off('order:added-to-session', refreshFromSocket);
      socket.off('bill:requested', refreshFromSocket);
      socket.off('bill:generated', refreshFromSocket);
      socket.off('payment:initiated', refreshFromSocket);
      socket.off('payment:completed', refreshFromSocket);
      socket.off('payment:failed', refreshFromSocket);
      socket.off('session:closed', refreshFromSocket);
    };
  }, [billData?.session?.tableNumber, activeTable]);

  useEffect(() => {
    const ref = billData?.session?.upiReference;
    const amount = billData?.billing?.grandTotal;
    if (!ref || !amount || billData?.session?.paymentStatus === 'paid') {
      setUpiQrUrl('');
      return;
    }
    const upiUri = `upi://pay?pa=dineza@upi&pn=DINEZA&tr=${ref}&am=${amount}&cu=INR`;
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 1,
      color: { dark: '#25221F', light: '#FFFFFF' },
    })
      .then(setUpiQrUrl)
      .catch(() => {});
  }, [billData?.session?.upiReference, billData?.billing?.grandTotal, billData?.session?.paymentStatus]);

  const handleRequestBill = async () => {
    if (!billData?.session?._id) return;
    setBusy(true);
    try {
      await sessionService.requestBill(billData.session._id);
      dispatch(showToast('Final bill requested! Your waiter has been notified.'));
      await loadBill();
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setBusy(false);
    }
  };

  const handleSelectCash = async () => {
    setBusy(true);
    try {
      const res = await sessionService.payment(billData.session._id, {
        method: 'cash',
        action: 'initiate',
      });
      setBillData(res.data);
      dispatch(showToast('Cash selected. Please pay your waiter or counter.'));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setBusy(false);
    }
  };

  const handleInitiateUpi = async (app) => {
    setSelectedUpiApp(app);
    setBusy(true);
    try {
      const res = await sessionService.payment(billData.session._id, {
        method: 'upi',
        action: 'initiate',
        upiApp: app,
      });
      setBillData(res.data);
      dispatch(showToast('Dynamic UPI QR generated'));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyUpi = async (simulateFail = false) => {
    setBusy(true);
    try {
      const res = await sessionService.payment(billData.session._id, {
        method: 'upi',
        action: 'verify',
        upiReference: billData.session.upiReference,
        simulateFail,
      });
      setBillData(res.data);
      dispatch(showToast('Payment verified! Thank you for dining with us.'));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
      await loadBill();
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12">
        <Loader label="Loading your dining bill..." />
      </div>
    );
  }

  if (error || !billData) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <EmptyState
          icon={Receipt}
          title="No active dining bill yet"
          description={
            error ||
            'Scan your table QR code and place an order to start your running dining bill.'
          }
          action={<Button onClick={() => navigate('/menu')}>Explore Menu</Button>}
        />
      </div>
    );
  }

  const { restaurant, session, orders, items, billing } = billData;
  const isPaid = session.paymentStatus === 'paid';
  const isClosed = session.status === 'closed';

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5 animate-fade-in">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        {!isClosed ? (
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-600 hover:text-espresso-900"
          >
            <ArrowLeft size={16} /> Back to Menu
          </Link>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFeedbackOpen(true)}>
            <MessageSquareHeart size={15} />
            Feedback
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer size={15} />
            Print Bill
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Download size={15} />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Fine-Dining Receipt Card */}
      <Card className="print-invoice bg-white border border-sand-200 rounded-3xl shadow-[0_12px_40px_rgba(37,34,31,0.08)] overflow-hidden">
        {/* Decorative Gold/Terracotta Top Accent */}
        <div className="h-2 bg-gradient-to-r from-[#B4833E] via-brand-500 to-[#B4833E]" />

        <CardBody className="p-6 sm:p-10 flex flex-col gap-7">
          {/* 2. Bill Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b border-sand-200">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <DinezaIcon size="lg" />
                <div>
                  <DinezaLogo size="sm" showIcon={false} />
                  <div className="text-xs font-semibold text-espresso-900 mt-0.5">
                    {restaurant.name}
                  </div>
                  <div className="text-xs text-espresso-600">{restaurant.address}</div>
                </div>
              </div>
              <div className="text-xs text-espresso-600 mt-1">
                Tel: {restaurant.phone} &bull; GSTIN: {restaurant.gstin}
              </div>
            </div>

            <div className="sm:text-right flex flex-col gap-1">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#B4833E]">
                Your Dining Bill
              </span>
              <div className="font-heading font-extrabold text-lg text-espresso-900">
                {session.invoiceNumber || session.sessionCode}
              </div>
              <div className="text-xs text-espresso-600">
                {new Date(session.invoiceGeneratedAt || session.startedAt).toLocaleString()}
              </div>
            </div>
          </div>

          {/* 3. Customer & Session Information */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-cream-50 border border-sand-200 text-xs">
            <div>
              <div className="text-espresso-400 font-semibold uppercase tracking-wider">Guest</div>
              <div className="font-bold text-espresso-900 mt-0.5">{session.customerName}</div>
              {session.phone && <div className="text-espresso-600">{session.phone}</div>}
            </div>
            <div>
              <div className="text-espresso-400 font-semibold uppercase tracking-wider">Table</div>
              <div className="font-bold text-espresso-900 mt-0.5">Table {session.tableNumber}</div>
            </div>
            <div>
              <div className="text-espresso-400 font-semibold uppercase tracking-wider">Session ID</div>
              <div className="font-bold text-espresso-900 mt-0.5">{session.sessionCode}</div>
            </div>
            <div>
              <div className="text-espresso-400 font-semibold uppercase tracking-wider">Status</div>
              <div className="mt-1">
                <Badge variant={isPaid ? 'success' : 'warning'}>
                  {session.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>

          {/* 4. Consolidated Ordered Items */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-espresso-600">
                Itemized Charges ({orders.length} {orders.length === 1 ? 'Order' : 'Orders'})
              </h2>
              <Link
                to="/track"
                className="no-print text-xs font-semibold text-brand-500 hover:text-brand-600"
              >
                View Order Details
              </Link>
            </div>

            <div className="divide-y divide-sand-200 border-y border-sand-200">
              {items.map((item, idx) => (
                <div
                  key={`${item.orderCode}-${idx}`}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-espresso-900">{item.name}</span>
                      <span className="text-[11px] text-espresso-400 font-medium">
                        ({item.orderCode})
                      </span>
                    </div>
                    <div className="text-xs text-espresso-600 mt-0.5">
                      {item.quantity} &times; {formatCurrency(item.unitPrice)}
                      {item.selectedSize?.label ? ` • ${item.selectedSize.label}` : ''}
                      {item.selectedAddons?.length > 0
                        ? ` • +${item.selectedAddons.map((a) => a.label).join(', ')}`
                        : ''}
                    </div>
                  </div>
                  <div className="text-sm font-bold tabular-nums text-espresso-900 shrink-0">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Billing Summary */}
          <div className="flex flex-col gap-2.5 sm:ml-auto sm:w-80 text-sm">
            <div className="flex justify-between text-espresso-600">
              <span>Subtotal</span>
              <span className="tabular-nums font-semibold">{formatCurrency(billing.subtotal)}</span>
            </div>
            {billing.discount > 0 && (
              <div className="flex justify-between text-basil-600">
                <span>Discount</span>
                <span className="tabular-nums font-semibold">
                  -{formatCurrency(billing.discount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-espresso-600">
              <span>GST (5%)</span>
              <span className="tabular-nums font-semibold">{formatCurrency(billing.tax)}</span>
            </div>
            {billing.serviceCharge > 0 && (
              <div className="flex justify-between text-espresso-600">
                <span>Service Charge</span>
                <span className="tabular-nums font-semibold">
                  {formatCurrency(billing.serviceCharge)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-3 mt-1 border-t-2 border-espresso-900">
              <span className="font-heading font-extrabold text-base text-espresso-900">
                Grand Total
              </span>
              <span className="font-heading font-extrabold text-2xl tabular-nums text-espresso-900">
                {formatCurrency(billing.grandTotal)}
              </span>
            </div>
          </div>

          {/* 6. Payment Section */}
          <div className="p-5 rounded-2xl border border-sand-200 bg-cream-50/80 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isPaid ? (
                  <CheckCircle2 size={18} className="text-basil-600" />
                ) : (
                  <Clock size={18} className="text-saffron-600" />
                )}
                <strong className="text-sm text-espresso-900">
                  Payment Status: {isPaid ? 'Paid' : 'Pending'}
                </strong>
              </div>
              <Badge variant={isPaid ? 'success' : 'warning'}>
                {isPaid ? 'PAID' : `DUE ${formatCurrency(billing.grandTotal)}`}
              </Badge>
            </div>

            {isPaid ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <span className="text-espresso-400 uppercase font-semibold">Method</span>
                  <div className="font-bold text-espresso-900 uppercase mt-0.5">
                    {session.paymentMethod}
                  </div>
                </div>
                {session.transactionId && (
                  <div>
                    <span className="text-espresso-400 uppercase font-semibold">Transaction ID</span>
                    <div className="font-bold text-espresso-900 mt-0.5">
                      {session.transactionId}
                    </div>
                  </div>
                )}
                <div>
                  <span className="text-espresso-400 uppercase font-semibold">Paid At</span>
                  <div className="font-bold text-espresso-900 mt-0.5">
                    {session.paidAt ? new Date(session.paidAt).toLocaleString() : 'Confirmed'}
                  </div>
                </div>
                <div className="no-print sm:col-span-3 pt-2 flex flex-wrap gap-2.5">
                  <Button size="sm" onClick={() => navigate('/track')}>
                    Track Live Order Status
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setFeedbackOpen(true)}>
                    <MessageSquareHeart size={15} />
                    Leave Feedback
                  </Button>
                </div>
              </div>
            ) : (
              <div className="no-print flex flex-col gap-4">
                {session.status === 'active' && (
                  <Button onClick={handleRequestBill} loading={busy} className="w-full sm:w-fit">
                    <Receipt size={16} />
                    Request Final Bill from Waiter
                  </Button>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSelectCash}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 ${
                      session.paymentMethod === 'cash'
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-sand-200 bg-white hover:bg-cream-50'
                    }`}
                  >
                    <Banknote size={22} className="text-brand-500 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-espresso-900">Pay with Cash</div>
                      <div className="text-xs text-espresso-600">
                        Waiter or counter confirms collection
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleInitiateUpi(selectedUpiApp)}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 ${
                      session.paymentMethod === 'upi'
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-sand-200 bg-white hover:bg-cream-50'
                    }`}
                  >
                    <Smartphone size={22} className="text-brand-500 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-espresso-900">Pay via UPI</div>
                      <div className="text-xs text-espresso-600">GPay, PhonePe, Paytm QR</div>
                    </div>
                  </button>
                </div>

                {session.paymentMethod === 'cash' && (
                  <div className="p-3 rounded-xl bg-saffron-50 border border-saffron-600/20 text-xs font-semibold text-espresso-900">
                    Cash payment pending — please hand {formatCurrency(billing.grandTotal)} to
                    your waiter or counter staff to complete the bill.
                  </div>
                )}

                {session.paymentMethod === 'upi' && upiQrUrl && (
                  <div className="p-4 rounded-2xl bg-white border border-sand-200 flex flex-col sm:flex-row items-center gap-5">
                    <img
                      src={upiQrUrl}
                      alt="Dynamic UPI Payment QR"
                      className="w-40 h-40 rounded-xl border border-sand-200 p-1.5"
                    />
                    <div className="flex flex-col gap-2.5 flex-1">
                      <div className="flex flex-wrap gap-1.5">
                        {['gpay', 'phonepe', 'paytm'].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => handleInitiateUpi(app)}
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase cursor-pointer ${
                              selectedUpiApp === app
                                ? 'bg-espresso-900 text-white'
                                : 'bg-cream-100 text-espresso-600'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-espresso-600">
                        Ref: <strong>{session.upiReference}</strong> &bull; Amount:{' '}
                        <strong>{formatCurrency(billing.grandTotal)}</strong>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" loading={busy} onClick={() => handleVerifyUpi(false)}>
                          Verify &amp; Complete UPI Payment
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => handleVerifyUpi(true)}
                        >
                          Simulate Failed Payment
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 8. Restaurant Branding Footer */}
          <div className="pt-4 border-t border-sand-200 text-center flex flex-col items-center gap-1">
            <div className="inline-flex items-center gap-1.5 text-sm font-heading font-bold text-espresso-900">
              <Sparkles size={14} className="text-[#B4833E]" />
              Thank you for dining with us!
            </div>
            <p className="text-xs text-espresso-600">Prepared with care by DINEZA</p>
          </div>
        </CardBody>
      </Card>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        sessionId={session._id}
        tableNumber={session.tableNumber}
        customerName={session.customerName}
      />
    </div>
  );
}
