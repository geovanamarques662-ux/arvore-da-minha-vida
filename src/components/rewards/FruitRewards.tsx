'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FruitRecord } from '@/lib/types';

interface FruitRewardsProps {
  fruits: FruitRecord[];
  consecutiveDays: number;
}

export default function FruitRewards({ fruits, consecutiveDays }: FruitRewardsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#D4AF37]">
          Frutos Conquistados
        </h2>
        <span className="text-xs text-[#A5D6A7] opacity-70">
          🔥 {consecutiveDays} dias seguidos
        </span>
      </div>

      {fruits.length === 0 ? (
        <p className="text-xs text-[#81C784] opacity-50 italic text-center py-4">
          Continue sua constância — os frutos virão.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {fruits.map((fruit, i) => (
              <motion.div
                key={fruit.id}
                initial={{ scale: 0, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 400 }}
                className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl bg-[#0F3D2E]/60 border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-colors"
                title={fruit.reason}
              >
                <span className="text-xl">{fruit.emoji}</span>
                <span className="text-[10px] text-[#D4AF37] opacity-70 text-center max-w-[60px] leading-tight">
                  {fruit.reason}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
