'use client';
import { motion, Variants } from 'framer-motion';
import { useState } from 'react';

export default function FoldedAccordion() {
  const [open, setOpen] = useState(false);

  const folds = [0, 1, 2]; // 3 divs

  const variants = {
    closed: { rotateX: 90, opacity: 0, transformOrigin: 'top', height: 0 },
    open: (i: number) => ({
      rotateX: 0,
      opacity: 1,
      height: 'auto',
      transformOrigin: 'top',
      transition: {
        delay: i * 0.15,
        duration: 0.5,
        ease: 'easeOut',
      },
    }),
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-10">
      <button
        onClick={() => setOpen(!open)}
        className="mb-6 px-6 py-3 bg-blue-600 text-white rounded-lg shadow"
      >
        {open ? 'Close Accordion' : 'Open Accordion'}
      </button>

      <div className="w-full max-w-md perspective-[1000px] space-y-2">
        {folds.map((i) => (
          <motion.div
            key={i}
            custom={i}
            variants={variants as Variants}
            animate={open ? 'open' : 'closed'}
            className="bg-white rounded-lg shadow p-6 origin-top"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <h3 className="font-semibold text-gray-700">Section {i + 1}</h3>
            <p className="text-gray-500 text-sm mt-2">
              This is the content of section {i + 1}. It unfolds like paper.
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
