import React, { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({ children, className = '', delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.38, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.018,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: EASE_SMOOTH },
  },
};

export function StaggerGrid({ children, className = '' }) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({ value, formatter }) {
  const [display, setDisplay] = useState(Number(value) || 0);

  useEffect(() => {
    const target = Number(value) || 0;
    const controls = animate(display, target, {
      duration: 0.65,
      ease: EASE_SMOOTH,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value]);

  return <>{formatter ? formatter(display) : display}</>;
}

export function SkeletonCard() {
  return (
    <div className="bg-white border border-sand-200 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-cream-100" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-5 w-2/3 bg-cream-100 rounded-lg" />
        <div className="h-3.5 w-full bg-cream-100 rounded-lg" />
        <div className="h-3.5 w-4/5 bg-cream-100 rounded-lg" />
        <div className="pt-3 border-t border-sand-200 flex justify-between items-center">
          <div className="h-5 w-16 bg-cream-100 rounded-lg" />
          <div className="h-8 w-24 bg-cream-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
