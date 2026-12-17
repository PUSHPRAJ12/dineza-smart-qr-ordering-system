import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import QRCode from 'qrcode';
import { Banknote, CheckCircle2, CreditCard, QrCode, ShoppingBag } from 'lucide-react';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, Input, Modal, Select } from '../../components';
import { clearCart, selectCartItems, selectCartTotals } from '../../redux/slices/cartSlice';
import { createOrderAsync } from '../../redux/slices/orderSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { formatCurrency } from '../../utils/formatters';

const PAYMENT_OPTIONS = [
  { id: 'upi', label: 'UPI / Scan & Pay', desc: 'GPay, PhonePe, Paytm', icon: QrCode },
  { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'cash', label: 'Cash at Counter', desc: 'Pay cash & collect bill', icon: Banknote },
];

export function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const qrToken = useSelector((state) => state.ui.qrToken);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [diningMode, setDiningMode] = useState(qrToken ? 'dine-in' : 'takeaway');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [upiQrUrl, setUpiQrUrl] = useState('');

  useEffect(() => {
    if (qrToken) {
      setDiningMode('dine-in');
    }
  }, [qrToken]);

  useEffect(() => {
    if (!upiModalOpen) return;
    const uri = `upi://pay?pa=dineza@upi&pn=DINEZA&am=${totals.total}&cu=INR`;
    QRCode.toDataURL(uri, {
      width: 240,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then(setUpiQrUrl)
      .catch(() => {});
  }, [upiModalOpen, totals.total]);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <EmptyState
          icon={ShoppingBag}
          title="No items to check out"
          description="Add dishes to your cart before proceeding to payment."
          action={<Button onClick={() => navigate('/menu')}>Go to Menu</Button>}
        />
      </div>
    );
  }

  const submitPaidOrder = async () => {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const created = await dispatch(
        createOrderAsync({
          tableNumber: diningMode === 'dine-in' ? activeTable : 'TAKEAWAY',
          qrToken: diningMode === 'dine-in' ? qrToken : undefined,
          customerName: customerName.trim(),
          phone: phone.trim(),
          diningMode,
          paymentMethod,
          payNow: true,
          couponCode: totals.couponCode,
          items,
        })
      ).unwrap();

      setUpiModalOpen(false);
      dispatch(clearCart());
      dispatch(showToast(`Payment confirmed! Bill ${created.invoiceNumber || created.id} generated.`));
      if (created.sessionId) {
        navigate(`/bill/${created.sessionId}`);
      } else {
        navigate(`/track/${created.id}`);
      }
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Could not complete payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!customerName.trim()) {
      setError('Please enter your name before payment.');
      return;
    }
    if (diningMode === 'dine-in' && !qrToken) {
      setError('Dine-in requires a verified table QR scan. Switch to Takeaway or scan a table QR.');
      return;
    }
    if (paymentMethod === 'upi') {
      setUpiModalOpen(true);
      return;
    }
    await submitPaidOrder();
  };

  return (
    <>
      <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
            Payment &amp; Checkout
          </h1>
          <p className="text-sm text-espresso-600">
            Complete payment to generate your restaurant bill and send your order to the kitchen.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-crimson-50 border border-crimson-600/20 text-sm font-semibold text-crimson-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
          <div className="flex flex-col gap-5">
            <Card>
              <CardHeader>
                <strong>Guest &amp; Table Details</strong>
                <Badge variant="primary">
                  {diningMode === 'dine-in' ? `Table ${activeTable}` : 'Takeaway'}
                </Badge>
              </CardHeader>
              <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name"
                  placeholder="e.g., Aarav Sharma"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setError('');
                  }}
                  required
                />
                <Input
                  label="Phone Number (Optional)"
                  placeholder="For order & bill updates"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Select
                  label="Dining Option"
                  value={diningMode}
                  onChange={(e) => setDiningMode(e.target.value)}
                  options={[
                    { value: 'dine-in', label: 'Dine-In (Verified Table QR)' },
                    { value: 'takeaway', label: 'Takeaway Pickup' },
                  ]}
                />
                {diningMode === 'dine-in' && (
                  <Input
                    label="Verified Table"
                    value={activeTable}
                    readOnly
                    hint={qrToken ? 'QR session verified' : 'Scan table QR to verify'}
                  />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <strong>Select Payment Method</strong>
              </CardHeader>
              <CardBody className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PAYMENT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = paymentMethod === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaymentMethod(option.id)}
                      className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                        active
                          ? 'border-brand-500 bg-brand-50/70 shadow-xs'
                          : 'border-sand-200 hover:bg-cream-50'
                      }`}
                    >
                      <Icon size={20} className={active ? 'text-brand-500' : 'text-espresso-600'} />
                      <div>
                        <div className="text-sm font-bold text-espresso-900">{option.label}</div>
                        <div className="text-xs text-espresso-600">{option.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <strong>Bill Summary</strong>
            </CardHeader>
            <CardBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.cartKey} className="flex justify-between gap-2 text-sm">
                    <span className="text-espresso-900">
                      <strong className="tabular-nums">{item.quantity}x</strong> {item.name}
                    </span>
                    <span className="tabular-nums font-semibold text-espresso-900">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-sand-200 text-sm">
                <div className="flex justify-between text-espresso-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-basil-600">
                    <span>Discount</span>
                    <span className="tabular-nums">-{formatCurrency(totals.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-espresso-600">
                  <span>GST (5%)</span>
                  <span className="tabular-nums">{formatCurrency(totals.tax)}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-espresso-900 pt-2 border-t border-sand-200">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatCurrency(totals.total)}</span>
                </div>
              </div>

              <Button type="submit" size="lg" loading={submitting} className="w-full">
                <CheckCircle2 size={18} />
                Pay &amp; Generate Bill &bull; {formatCurrency(totals.total)}
              </Button>
            </CardBody>
          </Card>
        </div>
      </form>

      <Modal
        isOpen={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        title="Complete UPI Payment"
        footer={
          <>
            <Button variant="ghost" onClick={() => setUpiModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={submitting} onClick={submitPaidOrder}>
              Confirm Payment &amp; Get Bill
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center text-center gap-3">
          {upiQrUrl && (
            <img
              src={upiQrUrl}
              alt="UPI Payment QR"
              className="w-48 h-48 rounded-2xl border border-sand-200 p-2 bg-white"
            />
          )}
          <div className="text-lg font-extrabold text-espresso-900 tabular-nums">
            {formatCurrency(totals.total)}
          </div>
          <p className="text-xs text-espresso-600 max-w-xs">
            Scan with GPay, PhonePe, or Paytm, then click Confirm Payment to generate your paid
            invoice and start food preparation.
          </p>
        </div>
      </Modal>
    </>
  );
}
