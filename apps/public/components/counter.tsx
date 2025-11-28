'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

interface NumberCounterProps {
  to: number;
  duration?: number;
  from?: number;
  renderAsBoxes?: boolean;
}

export function NumberCounter({
  to = 0,
  duration = 2,
  from = 0,
  renderAsBoxes = false,
}: NumberCounterProps) {
  const motionValue = useMotionValue(from);
  // Adjust stiffness based on duration - shorter duration = higher stiffness for faster animation
  const stiffness = duration > 0 ? Math.max(50, 200 / duration) : 100;
  const spring = useSpring(motionValue, {
    damping: 30,
    stiffness: stiffness,
  });

  const displayValue = useTransform(spring, (latest) => {
    return Math.floor(latest);
  });

  // Initialize with 8 zeros formatted with commas: "00,000,000"
  const [formattedValue, setFormattedValue] = useState('00,000,000');

  useEffect(() => {
    motionValue.set(to);
  }, [to, motionValue]);

  useEffect(() => {
    // Set initial formatted value
    const initialValue = from.toString().padStart(8, '0');
    setFormattedValue(initialValue.replace(/\B(?=(\d{3})+(?!\d))/g, ','));

    const unsubscribe = displayValue.on('change', (latest) => {
      // Format number with commas and pad to 8 digits
      const formatted = latest.toString().padStart(8, '0');
      setFormattedValue(formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
    });

    return () => unsubscribe();
  }, [displayValue, from]);

  if (renderAsBoxes) {
    return (
      <>
        {formattedValue.split('').map((char, index) => {
          if (char === ',') {
            return (
              <span
                key={index}
                className="text-neutral-aqua text-4xl font-bold"
              >
                {char}
              </span>
            );
          }
          return (
            <div
              key={index}
              className="bg-neutral-aqua dark:bg-gradient-dark dark:border-2 dark:shadow-drop-shadow dark:border-border-primary rounded-xl px-2 py-2 shadow-md flex items-center justify-center min-w-[50px] h-[70px]"
              style={{
                boxShadow: '0 0 20px 0 rgba(0, 191, 255, 0.4)',
              }}
            >
              <span className="text-white text-4xl dark:text-neutral-aqua font-bold">
                {char}
              </span>
            </div>
          );
        })}
      </>
    );
  }

  return <motion.span>{formattedValue}</motion.span>;
}
