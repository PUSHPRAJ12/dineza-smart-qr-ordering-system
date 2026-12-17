import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { MessageSquareHeart, Star } from 'lucide-react';
import { Button, Input, Modal } from '../index';
import { showToast } from '../../redux/slices/uiSlice';
import { feedbackService } from '../../services/feedbackService';

export function FeedbackModal({
  isOpen,
  onClose,
  sessionId,
  orderCode,
  tableNumber,
  customerName,
}) {
  const dispatch = useDispatch();
  const [rating, setRating] = useState(5);
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await feedbackService.create({
        sessionId,
        orderCode,
        tableNumber,
        customerName,
        rating,
        foodRating,
        serviceRating,
        comment,
      });
      dispatch(showToast('Thank you for sharing your feedback!'));
      setComment('');
      onClose();
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (label, value, setter) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold text-espresso-900">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setter(n)}
            className="p-1 cursor-pointer transition-transform hover:scale-110"
            aria-label={`${label} ${n} stars`}
          >
            <Star
              size={20}
              className={
                n <= value
                  ? 'fill-saffron-600 text-saffron-600'
                  : 'text-sand-300'
              }
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share Your Dining Feedback"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="feedback-form" loading={submitting}>
            <MessageSquareHeart size={16} />
            Submit Feedback
          </Button>
        </>
      }
    >
      <form id="feedback-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-xs text-espresso-600">
          Your review helps our chefs and dining team serve you better.
        </p>

        <div className="p-4 rounded-2xl bg-cream-50 border border-sand-200 flex flex-col gap-3">
          {renderStars('Overall Experience', rating, setRating)}
          {renderStars('Food Quality', foodRating, setFoodRating)}
          {renderStars('Table Service', serviceRating, setServiceRating)}
        </div>

        <Input
          label="Comments (Optional)"
          placeholder="Tell us what you loved or how we can improve..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </form>
    </Modal>
  );
}
