import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from 'lucide-react';
import { DinezaLogo } from '../index';

const RESTAURANT_CONTACT = {
  address:
    import.meta.env.VITE_RESTAURANT_ADDRESS?.trim() ||
    '42 Culinary Promenade, Indiranagar, Bengaluru 560038',
  phone:
    import.meta.env.VITE_RESTAURANT_PHONE?.trim() || '+91 80 4123 8900',
  email: import.meta.env.VITE_RESTAURANT_EMAIL?.trim() || '',
};

const SOCIAL_LINKS = [
  {
    key: 'instagram',
    label: 'Instagram',
    href: import.meta.env.VITE_SOCIAL_INSTAGRAM?.trim() || '',
    icon: Instagram,
  },
  {
    key: 'facebook',
    label: 'Facebook',
    href: import.meta.env.VITE_SOCIAL_FACEBOOK?.trim() || '',
    icon: Facebook,
  },
  {
    key: 'youtube',
    label: 'YouTube',
    href: import.meta.env.VITE_SOCIAL_YOUTUBE?.trim() || '',
    icon: Youtube,
  },
].filter((item) => /^https?:\/\/.+/i.test(item.href));

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Our Menu', to: '/menu' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const SUPPORT_LINKS = [
  { label: 'FAQs', to: '/faqs' },
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Feedback', to: '/feedback' },
];

export function CustomerFooter() {
  return (
    <footer
      aria-label="DINEZA site footer"
      className="no-print bg-[#1E1B18] text-[#FAF7F2] border-t border-[#D4AF6A]/25"
    >
      {/* Subtle champagne-gold hairline accent */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF6A]/55 to-transparent" />

      <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 pt-7 pb-20 sm:pt-12 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr_0.9fr_1.1fr] gap-6 sm:gap-8 lg:gap-10 pb-6 sm:pb-10 border-b border-white/10">
          {/* 1. Brand Section */}
          <div className="flex flex-col gap-2 sm:gap-3.5 max-w-sm">
            <Link to="/" aria-label="DINEZA Home" className="w-fit inline-flex items-center">
              <DinezaLogo variant="dark" size="sm" />
            </Link>
            <p className="text-xs sm:text-sm font-semibold text-[#D4AF6A] tracking-wide">
              Smart Dining. Seamless Experience.
            </p>
            <p className="text-xs sm:text-sm text-[#FAF7F2]/75 leading-relaxed">
              Experience smarter dining with QR-based ordering, real-time order tracking and
              seamless restaurant service.
            </p>
          </div>

          {/* 2 & 3. Quick Links + Customer Support (side-by-side 2 columns on mobile, distinct columns on lg) */}
          <div className="grid grid-cols-2 gap-6 lg:contents">
            <nav aria-label="Quick Links" className="flex flex-col gap-2 sm:gap-3">
              <h3 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#D4AF6A]">
                Quick Links
              </h3>
              <ul className="flex flex-col gap-1.5 sm:gap-2.5">
                {QUICK_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#FAF7F2]/80 hover:text-[#D4AF6A] hover:translate-x-1 transition-all duration-200"
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Customer Support" className="flex flex-col gap-2 sm:gap-3">
              <h3 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#D4AF6A]">
                Customer Support
              </h3>
              <ul className="flex flex-col gap-1.5 sm:gap-2.5">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#FAF7F2]/80 hover:text-[#D4AF6A] hover:translate-x-1 transition-all duration-200"
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* 4 & 5. Contact Information & Configured Social Media */}
          <div className="flex flex-col gap-2.5 sm:gap-3.5">
            <h3 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#D4AF6A]">
              Contact &amp; Connect
            </h3>

            <address className="not-italic flex flex-col gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#FAF7F2]/80">
              {RESTAURANT_CONTACT.address && (
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-[#D4AF6A] shrink-0 mt-0.5" />
                  <span className="leading-snug sm:leading-relaxed">{RESTAURANT_CONTACT.address}</span>
                </div>
              )}

              {RESTAURANT_CONTACT.phone && (
                <a
                  href={`tel:${RESTAURANT_CONTACT.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2 hover:text-[#D4AF6A] transition-colors w-fit"
                >
                  <Phone size={14} className="text-[#D4AF6A] shrink-0" />
                  <span>{RESTAURANT_CONTACT.phone}</span>
                </a>
              )}

              {RESTAURANT_CONTACT.email && (
                <a
                  href={`mailto:${RESTAURANT_CONTACT.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#D4AF6A] transition-colors w-fit"
                >
                  <Mail size={14} className="text-[#D4AF6A] shrink-0" />
                  <span>{RESTAURANT_CONTACT.email}</span>
                </a>
              )}
            </address>

            {SOCIAL_LINKS.length > 0 && (
              <div className="flex items-center gap-2.5 pt-0.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.key}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#D4AF6A]/35 bg-white/5 text-[#FAF7F2] grid place-items-center hover:border-[#D4AF6A] hover:text-[#D4AF6A] hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            )}

            <Link
              to="/menu"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF6A] hover:text-[#FAF7F2] transition-colors w-fit pt-1 group"
            >
              Browse Digital Menu
              <ArrowUpRight
                size={14}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </Link>
          </div>
        </div>

        {/* 6. Bottom Bar */}
        <div className="pt-4 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-2 text-center sm:text-left text-[11px] sm:text-xs">
          <p className="text-[#FAF7F2]/65">&copy; 2026 DINEZA. All rights reserved.</p>
          <p className="text-[#D4AF6A] font-medium tracking-wide">
            Designed for a smarter dining experience.
          </p>
        </div>
      </div>
    </footer>
  );
}
