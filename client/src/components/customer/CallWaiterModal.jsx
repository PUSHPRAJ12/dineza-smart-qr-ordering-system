import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BellRing, CheckCircle2, Clock } from 'lucide-react';
import { Badge, Button, Input, Modal } from '../index';
import { showToast } from '../../redux/slices/uiSlice';
import { getSocket } from '../../services/socket';
import { waiterCallService } from '../../services/waiterCallService';

const REQUEST_TYPES = [
  'General Help',
  'Need Water',
  'Request Bill',
  'Need Assistance',
  'Other',
];

export function CallWaiterModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const qrToken = useSelector((state) => state.ui.qrToken);

  const [requestType, setRequestType] = useState('General Help');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [activeCall, setActiveCall] = useState(null);

  useEffect(() => {
    if (!activeTable) return undefined;
    const socket = getSocket(null);
    socket.emit('join:table', activeTable);

    const handleUpdate = (call) => {
      if (call.tableNumber === activeTable) {
        setActiveCall(call);
      }
    };

    socket.on('waiter-call:accepted', handleUpdate);
    socket.on('waiter-call:completed', handleUpdate);
    socket.on('waiter-call:cancelled', handleUpdate);

    return () => {
      socket.off('waiter-call:accepted', handleUpdate);
      socket.off('waiter-call:completed', handleUpdate);
      socket.off('waiter-call:cancelled', handleUpdate);
    };
  }, [activeTable]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!qrToken) {
      setError('Please scan a valid table QR code first to call a waiter.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await waiterCallService.create({
        tableNumber: activeTable,
        qrToken,
        requestType,
        message,
      });
      setActiveCall(res.data);
      setMessage('');
      dispatch(showToast(`Waiter notified for Table ${activeTable}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Call Waiter — Table ${activeTable}`}
      footer={
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {activeCall && activeCall.status !== 'completed' && activeCall.status !== 'cancelled' ? (
          <div className="p-4 rounded-2xl bg-brand-50 border border-brand-500/20 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-espresso-900">
                {activeCall.status === 'accepted' ? (
                  <CheckCircle2 size={16} className="text-basil-600" />
                ) : (
                  <Clock size={16} className="text-brand-500" />
                )}
                {activeCall.requestType}
              </span>
              <Badge variant={activeCall.status === 'accepted' ? 'success' : 'primary'}>
                {activeCall.status}
              </Badge>
            </div>
            {activeCall.message && (
              <p className="text-xs text-espresso-600">&ldquo;{activeCall.message}&rdquo;</p>
            )}
            <p className="text-xs text-espresso-600">
              {activeCall.status === 'accepted'
                ? `${activeCall.assignedWaiterId?.name || 'Your waiter'} is on the way to your table.`
                : 'Your request has been sent to the assigned waiter.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-xl bg-crimson-50 text-xs font-semibold text-crimson-600">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider font-bold text-espresso-600">
                How can we help?
              </span>
              <div className="flex flex-wrap gap-2">
                {REQUEST_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setRequestType(type)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      requestType === type
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white text-espresso-600 border-sand-200 hover:bg-cream-100'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Optional Note"
              placeholder="e.g., 2 glasses of warm water, extra napkins"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <Button type="submit" loading={submitting} className="w-full">
              <BellRing size={16} />
              Send Request to Waiter
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
