import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Clock, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Badge, Button, Card, CardBody, EmptyState, FoodImage, Input } from '../../components';
import { VegIndicator } from '../../components/customer/VegIndicator';
import { addToCart } from '../../redux/slices/cartSlice';
import { setCartDrawerOpen, showToast } from '../../redux/slices/uiSlice';
import { calculateItemUnitPrice, formatCurrency } from '../../utils/formatters';

export function ProductDetailPage() {
  const { itemId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const products = useSelector((state) => state.menu.products);

  const dish = products.find((item) => item.id === itemId || item._id === itemId);

  const [selectedSize, setSelectedSize] = useState(dish?.sizes?.[0] || null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [spiceLevel, setSpiceLevel] = useState(dish?.spiceOptions?.[0] || '');
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!dish) return;
    setSelectedSize(dish.sizes?.[0] || null);
    setSelectedAddons([]);
    setSpiceLevel(dish.spiceOptions?.[0] || '');
    setNotes('');
    setQuantity(1);
  }, [dish]);

  if (!dish) {
    return (
      <EmptyState
        title="Dish not found"
        description="This menu item may have been removed or marked inactive."
        action={<Button onClick={() => navigate('/menu')}>Back to Menu</Button>}
      />
    );
  }

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const unitPrice = calculateItemUnitPrice(dish, selectedSize, selectedAddons);
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    dispatch(
      addToCart({
        dish,
        selectedSize,
        selectedAddons,
        spiceLevel,
        notes,
        quantity,
      })
    );
    dispatch(setCartDrawerOpen(true));
    dispatch(showToast(`Added ${dish.name} to cart`));
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto animate-fade-in">
      <Link
        to="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-600 hover:text-espresso-900 w-fit"
      >
        <ArrowLeft size={16} />
        Back to Menu
      </Link>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr]">
          <div className="relative min-h-72 group">
            <FoodImage dish={dish} className="w-full h-full min-h-72" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/50 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="bg-white/95 px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs">
                <VegIndicator isVeg={dish.isVeg} />
                {dish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
              </span>
              <Badge variant="neutral">
                <Star size={12} className="fill-saffron-600 text-saffron-600" />
                {dish.rating || 4.8}
              </Badge>
            </div>
          </div>

          <CardBody className="p-6 sm:p-7 flex flex-col gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso-600">
                  <Clock size={13} className="text-brand-500" />
                  Prep time: {dish.prepTime || '15 min'}
                </span>
                {dish.isFeatured && <Badge variant="primary">Chef&apos;s Pick</Badge>}
              </div>
              <h1 className="text-2xl font-extrabold text-espresso-900">{dish.name}</h1>
              <p className="text-sm text-espresso-600 mt-2 leading-relaxed">
                {dish.description || dish.tagline}
              </p>
            </div>

            {dish.sizes?.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-espresso-600">
                  Select Size
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {dish.sizes.map((size) => {
                    const active = selectedSize?.id === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`p-3 rounded-xl border text-left cursor-pointer flex items-center justify-between transition-all ${
                          active
                            ? 'border-brand-500 bg-brand-50 shadow-xs'
                            : 'border-sand-200 hover:bg-cream-50'
                        }`}
                      >
                        <span className="text-sm font-semibold">{size.label}</span>
                        <span className="text-xs font-bold tabular-nums text-espresso-600">
                          {size.priceDelta > 0 ? `+${formatCurrency(size.priceDelta)}` : 'Base'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {dish.addons?.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-espresso-600">
                  Add-Ons
                </span>
                <div className="flex flex-col gap-2">
                  {dish.addons.map((addon) => {
                    const checked = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                          checked ? 'border-brand-500 bg-brand-50/70' : 'border-sand-200'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon)}
                            className="accent-brand-500 w-4 h-4"
                          />
                          {addon.label}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-espresso-600">
                          +{formatCurrency(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {dish.spiceOptions?.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-espresso-600">
                  Spice Level
                </span>
                <div className="flex flex-wrap gap-2">
                  {dish.spiceOptions.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSpiceLevel(level)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        spiceLevel === level
                          ? 'bg-espresso-900 text-white border-espresso-900'
                          : 'bg-white text-espresso-600 border-sand-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Input
              label="Special Cooking Notes"
              placeholder="Any allergies or cooking preference?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="pt-3 border-t border-sand-200 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 bg-cream-100 border border-sand-200 rounded-xl px-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <span className="w-7 text-center font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>

              <Button size="lg" onClick={handleAdd} className="flex-1 sm:flex-none">
                <ShoppingBag size={18} />
                Add to Order &bull; {formatCurrency(totalPrice)}
              </Button>
            </div>
          </CardBody>
        </div>
      </Card>
    </div>
  );
}
