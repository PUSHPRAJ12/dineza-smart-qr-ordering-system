import React from 'react';
import { motion } from 'framer-motion';
import { Check, ChefHat, Clock, Utensils } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../../data/menuData';
import { EASE_SMOOTH } from '../motion/MotionPrimitives';

const STEP_ICONS = {
  placed: Clock,
  preparing: ChefHat,
  ready: Utensils,
  served: Check,
};

export function OrderTimeline({ currentStatus }) {
  const currentIndex = Math.max(
    0,
    ORDER_STATUS_STEPS.findIndex((s) => s.key === currentStatus)
  );
  const progressPct = Math.round((currentIndex / (ORDER_STATUS_STEPS.length - 1)) * 100);

  return (
    <div className="flex flex-col gap-5">
      <div className="hidden sm:block relative h-2 rounded-full bg-cream-100 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.55, ease: EASE_SMOOTH }}
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-basil-600"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[step.key] || Check;
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;

          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.06, ease: EASE_SMOOTH }}
              className={`p-4 rounded-2xl border transition-colors duration-300 ${
                isActive
                  ? 'border-brand-500 bg-brand-50 shadow-xs'
                  : isCompleted
                    ? 'border-basil-600/30 bg-basil-50/70'
                    : 'border-sand-200 bg-white opacity-70'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span
                  className={`relative w-9 h-9 rounded-xl grid place-items-center transition-colors ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-xs'
                      : isCompleted
                        ? 'bg-basil-600 text-white'
                        : 'bg-cream-100 text-espresso-600'
                  }`}
                >
                  <Icon size={17} />
                  {isActive && (
                    <span className="absolute inset-0 rounded-xl ring-4 ring-brand-500/20 animate-pulse" />
                  )}
                </span>
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isActive
                      ? 'text-brand-600'
                      : isCompleted
                        ? 'text-basil-600'
                        : 'text-espresso-400'
                  }`}
                >
                  {isActive ? 'In Progress' : isCompleted ? 'Done' : `0${index + 1}`}
                </span>
              </div>
              <div className="text-sm font-bold text-espresso-900">{step.label}</div>
              <p className="text-xs text-espresso-600 mt-1 leading-relaxed">{step.description}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
