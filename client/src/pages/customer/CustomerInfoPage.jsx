import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquareHeart,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, CardBody } from '../../components';
import { FeedbackModal } from '../../components/customer/FeedbackModal';

const CONTACT_DETAILS = {
  address:
    import.meta.env.VITE_RESTAURANT_ADDRESS?.trim() ||
    '42 Culinary Promenade, Indiranagar, Bengaluru 560038',
  phone:
    import.meta.env.VITE_RESTAURANT_PHONE?.trim() || '+91 80 4123 8900',
  email: import.meta.env.VITE_RESTAURANT_EMAIL?.trim() || '',
};

const FAQ_ITEMS = [
  {
    q: 'How does QR table ordering work at DINEZA?',
    a: 'Scan the QR code on your table standee to verify your table automatically, customize dishes with add-ons, and place orders directly to our live kitchen board.',
  },
  {
    q: 'How do I pay and receive my digital bill?',
    a: 'Complete payment via UPI, Card, or Cash at Checkout to receive an itemized digital invoice immediately and track preparation live.',
  },
  {
    q: 'Can I request a waiter from my table?',
    a: 'Yes. Tap the Call Waiter button in the top navigation bar at any time for water, assistance, or table service.',
  },
];

const PAGE_COPY = {
  about: {
    badge: 'Our Story',
    title: 'About DINEZA',
    subtitle: 'Smart Dining. Seamless Experience.',
    body: 'DINEZA connects wood-fired craftsmanship with effortless table technology — letting guests browse live menus, customize every dish, pay digitally, and track kitchen preparation in real time.',
  },
  contact: {
    badge: 'Visit & Reach Us',
    title: 'Contact DINEZA',
    subtitle: 'Questions, group reservations, or table assistance',
    body: 'Reach our restaurant desk using the verified details below, or tap Call Waiter in the top bar while dining with us.',
  },
  faqs: {
    badge: 'Guest Guide',
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need for a smooth table ordering experience',
    body: '',
  },
  privacy: {
    badge: 'Data & Security',
    title: 'Privacy Policy',
    subtitle: 'How DINEZA handles your dining session data',
    body: 'Your name, optional phone number, table session details, and order preferences are used solely to prepare your meal, generate your digital invoice, and share live kitchen updates.',
  },
  terms: {
    badge: 'Dining Terms',
    title: 'Terms & Conditions',
    subtitle: 'Guest ordering and billing terms',
    body: 'All menu prices and applicable taxes (5% GST) are calculated transparently at checkout. Orders are prepared fresh upon confirmation; please notify your waiter immediately for any dietary allergies.',
  },
  feedback: {
    badge: 'Guest Review',
    title: 'Share Your Feedback',
    subtitle: 'Tell us how your dining experience was today',
    body: 'Your ratings for food quality and table service help our kitchen and dining team serve you even better.',
  },
};

export function CustomerInfoPage({ section = 'about' }) {
  const navigate = useNavigate();
  const activeTable = useSelector((state) => state.ui.activeTableNumber);
  const latestOrderId = useSelector((state) => state.orders.latestOrderId);
  const orders = useSelector((state) => state.orders.orders);
  const latestOrder = orders.find((o) => o.id === latestOrderId) || orders[0];
  const [feedbackOpen, setFeedbackOpen] = useState(section === 'feedback');

  const meta = PAGE_COPY[section] || PAGE_COPY.about;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6 animate-fade-in">
      <Link
        to="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-600 hover:text-espresso-900 w-fit"
      >
        <ArrowLeft size={16} /> Back to Menu
      </Link>

      <Card>
        <CardBody className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="primary">{meta.badge}</Badge>
            <Badge variant="neutral">Table {activeTable}</Badge>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">{meta.title}</h1>
            <p className="text-sm font-medium text-[#9C6B3B] mt-1">{meta.subtitle}</p>
          </div>

          {meta.body && (
            <p className="text-sm sm:text-base text-espresso-600 leading-relaxed">{meta.body}</p>
          )}

          {section === 'faqs' && (
            <div className="flex flex-col gap-3 pt-1">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="p-4 rounded-2xl bg-cream-50 border border-sand-200 flex flex-col gap-1.5"
                >
                  <div className="text-sm font-bold text-espresso-900 flex items-center gap-2">
                    <HelpCircle size={15} className="text-brand-500 shrink-0" />
                    {item.q}
                  </div>
                  <p className="text-xs sm:text-sm text-espresso-600 leading-relaxed pl-6">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          )}

          {(section === 'contact' || section === 'about') && (
            <div className="p-4 rounded-2xl bg-cream-50 border border-sand-200 flex flex-col gap-2.5 text-sm text-espresso-900">
              <div className="flex items-start gap-2.5">
                <MapPin size={16} className="text-brand-500 shrink-0 mt-0.5" />
                <span>{CONTACT_DETAILS.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="text-brand-500 shrink-0" />
                <span>{CONTACT_DETAILS.phone}</span>
              </div>
              {CONTACT_DETAILS.email && (
                <div className="flex items-center gap-2.5">
                  <Mail size={16} className="text-brand-500 shrink-0" />
                  <span>{CONTACT_DETAILS.email}</span>
                </div>
              )}
            </div>
          )}

          {(section === 'privacy' || section === 'terms') && (
            <div className="p-4 rounded-2xl bg-cream-50 border border-sand-200 flex items-center gap-3 text-xs sm:text-sm text-espresso-600">
              <ShieldCheck size={18} className="text-basil-600 shrink-0" />
              <span>Protected session handling with table-verified QR tokens and encrypted auth.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {section === 'feedback' ? (
              <Button onClick={() => setFeedbackOpen(true)}>
                <MessageSquareHeart size={16} />
                Open Feedback Form
              </Button>
            ) : (
              <Button onClick={() => navigate('/menu')}>
                <Sparkles size={16} />
                Explore Menu
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/')}>
              Return Home
            </Button>
          </div>
        </CardBody>
      </Card>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        sessionId={latestOrder?.sessionId}
        orderCode={latestOrder?.id}
        tableNumber={activeTable}
        customerName={latestOrder?.customerName}
      />
    </div>
  );
}
