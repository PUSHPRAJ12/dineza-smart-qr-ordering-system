import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Check, Clock, Minus, Plus, SlidersHorizontal, Star } from 'lucide-react';
import { Badge, Button, Card, CardBody, FoodImage } from '../index';
import { VegIndicator } from './VegIndicator';
import { selectCartItems, updateCartQuantity } from '../../redux/slices/cartSlice';
import { formatCurrency } from '../../utils/formatters';

export function DishCard({ dish, onQuickAdd, onCustomize }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const [justAdded, setJustAdded] = useState(false);

  const dishId = dish.id || dish._id;
  const matchingEntries = cartItems.filter((entry) => entry.dishId === dishId);
  const cartQty = matchingEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  const hasOptions = Boolean(
    dish.sizes?.length || dish.addons?.length || dish.spiceOptions?.length
  );

  const handleAdd = () => {
    // Swiggy / Zomato flow: open size & add-ons modal when dish is customizable
    if (hasOptions && onCustomize) {
      onCustomize(dish);
      return;
    }
    onQuickAdd(dish);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  const handleDecrement = () => {
    const target = matchingEntries[matchingEntries.length - 1];
    if (!target) return;
    dispatch(updateCartQuantity({ cartKey: target.cartKey, quantity: target.quantity - 1 }));
  };

  return (
    <Card interactive className="flex flex-col overflow-hidden group">
      <Link to={`/menu/${dishId}`} className="relative aspect-[4/3] w-full overflow-hidden">
        <FoodImage dish={dish} className="w-full h-full" />

        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/45 via-transparent to-transparent pointer-events-none" />

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-900">
            <VegIndicator isVeg={dish.isVeg} />
            {dish.isVeg ? 'Veg' : 'Non-Veg'}
          </span>
          {dish.isFeatured && <Badge variant="primary">Chef&apos;s Pick</Badge>}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1 text-xs font-semibold text-espresso-900">
            <Clock size={12} className="text-brand-500" />
            {dish.prepTime || '15 min'}
          </span>
          <span className="bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1 text-xs font-bold text-espresso-900">
            <Star size={12} className="fill-saffron-600 text-saffron-600" />
            {dish.rating || 4.8}
          </span>
        </div>
      </Link>

      <CardBody className="flex-1 flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-1.5">
          <Link
            to={`/menu/${dishId}`}
            className="font-heading font-bold text-lg text-espresso-900 group-hover:text-brand-500 transition-colors leading-snug"
          >
            {dish.name}
          </Link>
          <p className="text-xs sm:text-sm text-espresso-600 line-clamp-2 leading-relaxed">
            {dish.tagline || dish.description}
          </p>
        </div>

        <div className="mt-auto pt-3.5 border-t border-sand-200 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-extrabold text-espresso-900 tabular-nums">
              {formatCurrency(dish.price)}
            </div>
            {hasOptions && (
              <button
                type="button"
                onClick={() => onCustomize(dish)}
                className="text-[11px] font-semibold text-espresso-500 hover:text-brand-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <SlidersHorizontal size={10} />
                Customisable
              </button>
            )}
          </div>

          <div className="flex flex-col items-end gap-1">
            {cartQty > 0 ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-basil-600 text-white px-2 py-1 shadow-xs">
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  aria-label={`Remove one ${dish.name}`}
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-5 text-center text-sm font-extrabold tabular-nums">
                  {cartQty}
                </span>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  aria-label={`Add another ${dish.name}`}
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <Button size="sm" onClick={handleAdd} className="min-w-[84px]">
                <motion.span
                  key={justAdded ? 'added' : 'add'}
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center gap-1"
                >
                  {justAdded ? <Check size={15} /> : <Plus size={15} />}
                  {justAdded ? 'Added' : 'ADD'}
                </motion.span>
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
