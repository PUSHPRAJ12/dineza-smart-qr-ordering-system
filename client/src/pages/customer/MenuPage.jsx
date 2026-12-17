import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, UtensilsCrossed } from 'lucide-react';
import { Button, EmptyState, Input, Select } from '../../components';
import { DishCard } from '../../components/customer/DishCard';
import { ProductCustomizeModal } from '../../components/customer/ProductCustomizeModal';
import { SkeletonCard, StaggerGrid, StaggerItem } from '../../components/motion/MotionPrimitives';
import { addToCart } from '../../redux/slices/cartSlice';
import { setCartDrawerOpen, showToast } from '../../redux/slices/uiSlice';

export function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.menu.categories);
  const products = useSelector((state) => state.menu.products);

  const activeCategory = searchParams.get('category') || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [customizeDish, setCustomizeDish] = useState(null);

  const categoryTabs = useMemo(
    () => [{ id: 'all', slug: 'all', name: 'All Dishes', emoji: '🍽️' }, ...categories],
    [categories]
  );

  const filteredDishes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = products.filter((dish) => {
      if (dish.isAvailable === false) return false;
      const dishCat = dish.category || dish.categoryId?.slug;
      if (activeCategory !== 'all' && dishCat !== activeCategory) return false;
      if (dietFilter === 'veg' && !dish.isVeg) return false;
      if (dietFilter === 'nonveg' && dish.isVeg) return false;
      if (
        query &&
        !dish.name.toLowerCase().includes(query) &&
        !(dish.tagline || dish.description || '').toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [products, activeCategory, searchQuery, dietFilter, sortBy]);

  const selectCategory = (catSlug) => {
    if (catSlug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: catSlug });
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">Digital Menu</h1>
          <p className="text-sm text-espresso-600 mt-1">
            Tap any plate to customize size, toppings, or spice level.
          </p>
        </div>
        <span className="text-xs font-semibold text-espresso-600 bg-white border border-sand-200 px-3 py-1.5 rounded-full">
          Showing {filteredDishes.length} available dishes
        </span>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-sand-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-[0_2px_10px_rgba(37,34,31,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-end">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-espresso-400 pointer-events-none"
            />
            <Input
              placeholder="Search dishes, ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="[&_input]:pl-10"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-cream-100 p-1 rounded-xl">
            {[
              { id: 'all', label: 'All' },
              { id: 'veg', label: 'Veg Only' },
              { id: 'nonveg', label: 'Non-Veg' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  dietFilter === opt.id
                    ? 'bg-white text-espresso-900 shadow-xs'
                    : 'text-espresso-600 hover:text-espresso-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'featured', label: 'Sort: Recommended' },
              { value: 'price-asc', label: 'Price: Low to High' },
              { value: 'price-desc', label: 'Price: High to Low' },
              { value: 'rating', label: 'Top Rated' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categoryTabs.map((cat) => {
            const slug = cat.slug || cat.id;
            const active = activeCategory === slug;
            return (
              <button
                key={cat._id || slug}
                type="button"
                onClick={() => selectCategory(slug)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? 'bg-brand-500 text-white shadow-[0_4px_12px_rgba(232,93,42,0.28)]'
                    : 'bg-cream-100 text-espresso-600 hover:bg-sand-200 hover:text-espresso-900'
                }`}
              >
                <span>{cat.emoji || '🍽️'}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {useSelector((state) => state.menu.status) === 'loading' && products.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : filteredDishes.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No dishes match your filters"
          description="Try clearing your search or switching back to All Dishes."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setDietFilter('all');
                selectCategory('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <StaggerItem key={dish.id || dish._id}>
              <DishCard
                dish={dish}
                onQuickAdd={(selectedDish) => {
                  dispatch(addToCart({ dish: selectedDish, quantity: 1 }));
                  dispatch(setCartDrawerOpen(true));
                  dispatch(showToast(`Added ${selectedDish.name} to cart`));
                }}
                onCustomize={setCustomizeDish}
              />
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}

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
    </div>
  );
}
