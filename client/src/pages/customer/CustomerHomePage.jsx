
import React, { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  QrCode,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';

import { Badge, Button, Card, CardBody, Input, Modal } from '../../components';
import { DishCard } from '../../components/customer/DishCard';
import { ProductCustomizeModal } from '../../components/customer/ProductCustomizeModal';

import {
  EASE_SMOOTH,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../../components/motion/MotionPrimitives';

import { addToCart } from '../../redux/slices/cartSlice';

import {
  setActiveTable,
  verifyTableQrAsync,
  clearQrSession,
  setCartDrawerOpen,
  showToast,
} from '../../redux/slices/uiSlice';

import { HERO_FOOD_IMAGE } from '../../utils/foodImages';

export function CustomerHomePage() {
  const { tableId } = useParams();
  const [searchParams] = useSearchParams();

  const qrToken = searchParams.get('token');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const activeTable = useSelector(
    (state) => state.ui.activeTableNumber
  );
  const activeQrToken = useSelector(
    (state) => state.ui.qrToken
  );
  const qrStatus = useSelector(
    (state) => state.ui.qrStatus
  );
  const qrError = useSelector(
    (state) => state.ui.qrError
  );

  const latestOrderId = useSelector(
    (state) => state.orders.latestOrderId
  );

  const categories = useSelector(
    (state) => state.menu.categories
  );

  const products = useSelector(
    (state) => state.menu.products
  );

  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableDraft, setTableDraft] = useState(activeTable);
  const [customizeDish, setCustomizeDish] = useState(null);

  // Verify QR code when arriving via /table/:tableId?token=... (preserve verified session on /)
  useEffect(() => {
    if (!tableId) return;

    const normalized = tableId.trim().toUpperCase();
    setTableDraft(normalized);

    if (!qrToken) {
      dispatch(clearQrSession());
      dispatch(
        showToast({
          message: 'Missing table QR token. Please scan the table QR code again.',
          tone: 'info',
        })
      );
      return;
    }

    if (activeQrToken === qrToken && activeTable === normalized && qrStatus === 'valid') {
      return;
    }

    dispatch(verifyTableQrAsync({ table: normalized, token: qrToken }))
      .unwrap()
      .then((verified) => {
        dispatch(showToast(`Table ${verified.tableNumber} verified! Ready to order.`));
      })
      .catch((errMsg) => {
        dispatch(
          showToast({
            message: errMsg || 'QR verification failed.',
            tone: 'info',
          })
        );
      });
  }, [tableId, qrToken, activeQrToken, activeTable, qrStatus, dispatch]);

  const featuredDishes = products
    .filter(
      (item) =>
        item.isAvailable !== false && item.isFeatured
    )
    .slice(0, 6);

  const handleQuickAdd = (dish) => {
    dispatch(addToCart({ dish, quantity: 1 }));
    dispatch(setCartDrawerOpen(true));
    dispatch(showToast(`Added ${dish.name} to cart`));
  };

  const handleSaveTable = (e) => {
    e.preventDefault();

    const next =
      tableDraft.trim().toUpperCase() || 'T-04';

    // Manual table selection invalidates the previous QR session
    dispatch(clearQrSession());
    dispatch(setActiveTable(next));

    dispatch(showToast(`Switched to Table ${next}`));
    setTableModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-10">

      {tableId && qrStatus === 'verifying' && (
        <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-500/20 text-sm font-semibold text-brand-700 flex items-center gap-2">
          <QrCode size={16} className="animate-pulse" />
          Verifying Table {tableId.toUpperCase()} QR session...
        </div>
      )}

      {tableId && qrStatus === 'invalid' && (
        <div className="p-4 rounded-2xl bg-crimson-50 border border-crimson-600/25 text-sm font-semibold text-crimson-700 flex flex-wrap items-center justify-between gap-3">
          <span>
            {qrError || 'This table QR code is invalid or inactive. Please scan a fresh table QR.'}
          </span>
          <Button size="sm" variant="outline" onClick={() => navigate('/menu')}>
            Continue with Takeaway Menu
          </Button>
        </div>
      )}

      {/* Hero Section */}
      <Card className="overflow-hidden border-sand-200">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">

          <CardBody className="p-6 sm:p-10 bg-gradient-to-br from-white via-cream-50 to-brand-50/40 flex flex-col justify-center gap-5">

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_SMOOTH }}
              className="flex flex-wrap items-center gap-2"
            >
              <Badge variant="primary">
                <QrCode size={13} />
                Table {activeTable}
              </Badge>

              <Badge variant="success">
                <span className="w-1.5 h-1.5 rounded-full bg-basil-600 animate-pulse" />
                Kitchen Open Now
              </Badge>

              <Badge variant="neutral">
                <Clock size={12} />
                Avg. 12–15 min
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.36,
                delay: 0.06,
                ease: EASE_SMOOTH,
              }}
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.12] text-espresso-900"
            >
              Artisan Wood-Fired Dining, Ordered Straight From Your Table
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.36,
                delay: 0.12,
                ease: EASE_SMOOTH,
              }}
              className="text-espresso-600 text-base leading-relaxed max-w-xl"
            >
              Explore our seasonal menu, customize spice levels and toppings, and track your meal
              live from kitchen prep to table service.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.36,
                delay: 0.18,
                ease: EASE_SMOOTH,
              }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button
                size="lg"
                onClick={() => navigate('/menu')}
                className="group"
              >
                <UtensilsCrossed size={18} />
                Explore Menu

                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Button>

              {latestOrderId && (
                <Link
                  to={`/track/${latestOrderId}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-sand-200 bg-white text-sm font-semibold text-espresso-900 hover:bg-cream-100 hover:-translate-y-0.5 transition-all"
                >
                  <Clock size={16} className="text-brand-500" />
                  Track Order
                </Link>
              )}

              {!tableId && (
                <button
                  type="button"
                  onClick={() => setTableModalOpen(true)}
                  className="text-xs font-semibold text-espresso-600 hover:text-brand-500 underline underline-offset-4 cursor-pointer px-2"
                >
                  Switch Table
                </button>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.36,
                delay: 0.24,
                ease: EASE_SMOOTH,
              }}
              className="mt-1 p-3.5 rounded-2xl bg-brand-50 border border-brand-500/20 flex items-center justify-between gap-3 max-w-md"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-brand-500 text-white grid place-items-center shrink-0">
                  <Tag size={16} />
                </span>

                <div>
                  <div className="text-xs font-bold text-espresso-900">
                    10% Off Table Orders
                  </div>

                  <div className="text-xs text-espresso-600">
                    Use code{' '}
                    <strong className="text-brand-600">
                      TABLE10
                    </strong>{' '}
                    in cart
                  </div>
                </div>
              </div>

              <Badge variant="primary">Promo</Badge>
            </motion.div>

          </CardBody>

          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="relative min-h-64 lg:min-h-full overflow-hidden group"
          >
            <img
              src={HERO_FOOD_IMAGE}
              alt="DINEZA signature dining spread"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/65 via-espresso-950/15 to-transparent" />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.25,
                ease: EASE_SMOOTH,
              }}
              className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-white/92 backdrop-blur-md border border-white/60 shadow-lg flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1">
                  <Sparkles size={12} />
                  Contactless QR Dining
                </div>

                <div className="text-sm font-bold text-espresso-900 mt-0.5">
                  Freshly prepared to order &bull; Zero wait
                </div>
              </div>

              <Badge variant="success">Live</Badge>
            </motion.div>
          </motion.div>

        </div>
      </Card>

      {/* Categories */}
      <RevealSection className="flex flex-col gap-4">

        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-espresso-900">
              Browse by Category
            </h2>

            <p className="text-sm text-espresso-600 mt-0.5">
              Jump straight to your cravings
            </p>
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-500 hover:text-brand-600 group"
          >
            View all
            <ArrowRight
              size={15}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {categories.map((cat) => (
            <StaggerItem
              key={cat._id || cat.id}
              className="min-w-0"
            >
              <button
                type="button"
                onClick={() =>
                  navigate(`/menu?category=${cat.slug || cat.id}`)
                }
                className="w-full h-full p-4 rounded-2xl bg-white border border-sand-200 hover:border-brand-500 hover:-translate-y-1 hover:shadow-md transition-all duration-200 text-left cursor-pointer group flex flex-col gap-2"
              >
                <span className="w-10 h-10 rounded-xl bg-brand-50 grid place-items-center text-2xl group-hover:scale-110 transition-transform">
                  {cat.emoji || '🍽️'}
                </span>

                <span className="text-sm font-bold text-espresso-900 leading-tight">
                  {cat.name}
                </span>
              </button>
            </StaggerItem>
          ))}
        </StaggerGrid>

      </RevealSection>

      {/* Featured Dishes */}
      <RevealSection className="flex flex-col gap-5">

        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-espresso-900">
              Chef&apos;s Signature Picks
            </h2>

            <p className="text-sm text-espresso-600 mt-0.5">
              Highest-rated plates loved by guests tonight
            </p>
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-500 hover:text-brand-600 group"
          >
            Full menu
            <ArrowRight
              size={15}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDishes.map((dish) => (
            <StaggerItem key={dish.id || dish._id}>
              <DishCard
                dish={dish}
                onQuickAdd={handleQuickAdd}
                onCustomize={setCustomizeDish}
              />
            </StaggerItem>
          ))}
        </StaggerGrid>

      </RevealSection>

      {/* Product Customization */}
      <ProductCustomizeModal
        dish={customizeDish}
        isOpen={Boolean(customizeDish)}
        onClose={() => setCustomizeDish(null)}
        onAddToCart={(payload) => {
          dispatch(addToCart(payload));
          dispatch(setCartDrawerOpen(true));
          dispatch(showToast(`Added ${payload.dish.name} to cart`));
        }}
      />

      {/* Manual Table Selection */}
      <Modal
        isOpen={tableModalOpen}
        onClose={() => setTableModalOpen(false)}
        title="Switch Active Table"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setTableModalOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="table-switch-form"
            >
              Confirm Table
            </Button>
          </>
        }
      >
        <form
          id="table-switch-form"
          onSubmit={handleSaveTable}
          className="flex flex-col gap-4"
        >
          <p className="text-sm text-espresso-600">
            Enter your table number printed on the QR standee
            (e.g., T-01 through T-10).
          </p>

          <Input
            label="Table Number"
            value={tableDraft}
            onChange={(e) => setTableDraft(e.target.value)}
            required
          />
        </form>
      </Modal>

    </div>
  );
}
