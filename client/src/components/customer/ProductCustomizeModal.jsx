import React, { useEffect, useState } from 'react';
import { Check, Clock, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Badge, Button, FoodImage, Input, Modal } from '../index';
import { VegIndicator } from './VegIndicator';
import { calculateItemUnitPrice, formatCurrency } from '../../utils/formatters';

export function ProductCustomizeModal({ dish, isOpen, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [spiceLevel, setSpiceLevel] = useState('');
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

  if (!dish) return null;

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const unitPrice = calculateItemUnitPrice(dish, selectedSize, selectedAddons);
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    onAddToCart({
      dish,
      selectedSize,
      selectedAddons,
      spiceLevel,
      notes,
      quantity,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={dish.name}
      footer={
        <div className="w-full flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white border border-sand-200 rounded-xl px-2.5 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span className="w-6 text-center text-sm font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1 text-espresso-600 hover:text-espresso-900 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>

          <Button onClick={handleConfirm} className="flex-1 sm:flex-none">
            <ShoppingBag size={16} />
            Add Item &bull; {formatCurrency(totalPrice)}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5 max-h-[65vh] overflow-y-auto pr-1">
        <div className="relative h-40 rounded-2xl overflow-hidden">
          <FoodImage dish={dish} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/65 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="bg-white/95 px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5">
              <VegIndicator isVeg={dish.isVeg} />
              {dish.isVeg ? 'Vegetarian' : 'Non-Veg'} &bull; Base {formatCurrency(dish.price)}
            </span>
            <div className="flex items-center gap-1.5">
              <Badge variant="neutral">
                <Clock size={12} /> {dish.prepTime || '15 min'}
              </Badge>
              <Badge variant="neutral">
                <Star size={12} className="fill-saffron-600 text-saffron-600" /> {dish.rating || 4.8}
              </Badge>
            </div>
          </div>
        </div>

        <p className="text-sm text-espresso-600 leading-relaxed">{dish.description || dish.tagline}</p>

        {dish.sizes?.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-bold text-espresso-700">
                Choose Size / Portion
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cream-100 text-espresso-600">
                Required &bull; Select 1
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dish.sizes.map((size) => {
                const active = selectedSize?.id === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      active
                        ? 'border-brand-500 bg-brand-50 text-espresso-900 shadow-xs'
                        : 'border-sand-200 bg-white hover:bg-cream-50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      <span
                        className={`w-4 h-4 rounded-full border grid place-items-center ${
                          active ? 'border-brand-500' : 'border-sand-300'
                        }`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-brand-500" />}
                      </span>
                      {size.label}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-espresso-600">
                      {size.priceDelta > 0 ? `+${formatCurrency(size.priceDelta)}` : 'Included'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {dish.addons?.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-bold text-espresso-700">
                Add-Ons &amp; Extras
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600">
                {selectedAddons.length > 0
                  ? `${selectedAddons.length} selected`
                  : 'Optional'}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {dish.addons.map((addon) => {
                const checked = selectedAddons.some((a) => a.id === addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                      checked ? 'border-brand-500 bg-brand-50/70' : 'border-sand-200 hover:bg-cream-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon)}
                        className="sr-only"
                      />
                      <span
                        className={`w-4 h-4 rounded-md border grid place-items-center transition-colors ${
                          checked
                            ? 'bg-brand-500 border-brand-500 text-white'
                            : 'border-sand-300 bg-white'
                        }`}
                      >
                        {checked && <Check size={11} strokeWidth={3} />}
                      </span>
                      {addon.label}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-espresso-700">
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
            <span className="text-xs uppercase tracking-wider font-bold text-espresso-700">
              Spice Preference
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
                      : 'bg-white text-espresso-600 border-sand-200 hover:bg-cream-100'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        )}

        <Input
          label="Special Kitchen Instructions (Optional)"
          placeholder="e.g., Extra crispy, less spicy, serve dip on side"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </Modal>
  );
}
