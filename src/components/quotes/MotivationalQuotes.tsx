'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUOTES } from '@/lib/quotes-data';

export default function MotivationalQuotes() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % QUOTES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-10 flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={index}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="text-sm italic text-center text-[#A5D6A7] tracking-wide px-4"
          style={{ textShadow: '0 0 20px rgba(129,199,132,0.4)' }}
        >
          ✦ {QUOTES[index]} ✦
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
