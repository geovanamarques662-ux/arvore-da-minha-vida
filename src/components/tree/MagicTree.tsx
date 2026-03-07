'use client';

import { motion } from 'framer-motion';
import { getStageIndex, TREE_STAGES } from '@/lib/scoring';
import { FruitRecord } from '@/lib/types';

interface MagicTreeProps {
  points: number;
  fruits: FruitRecord[];
}

export default function MagicTree({ points, fruits }: MagicTreeProps) {
  const stageIndex = getStageIndex(points);
  const stage = TREE_STAGES[stageIndex];

  // How many fruits to show (max 8 on tree)
  const visibleFruits = Math.min(fruits.length, 8);
  const showFruits = stageIndex >= 5;
  const showGlow = stageIndex >= 7;
  const trunkHeight = 40 + stageIndex * 18;
  const canopyScale = 0.3 + stageIndex * 0.09;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Stage label */}
      <motion.div
        key={stage.label}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs font-medium tracking-widest uppercase text-[#81C784] opacity-80"
      >
        {stage.label}
      </motion.div>

      {/* Tree SVG */}
      <div className="relative flex items-end justify-center" style={{ height: 320, width: 260 }}>

        {/* Glow behind tree */}
        {showGlow && (
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(ellipse, rgba(129,199,132,0.25) 0%, transparent 70%)' }}
          />
        )}

        <motion.svg
          viewBox="0 0 200 300"
          width={220}
          height={300}
          animate={{ rotate: [0, 0.5, -0.5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Ground */}
          <ellipse cx="100" cy="295" rx="55" ry="8" fill="#0F3D2E" opacity="0.4" />

          {/* Trunk */}
          {stageIndex >= 1 && (
            <motion.rect
              x="90" y={300 - trunkHeight} width="20" height={trunkHeight}
              rx="6" fill="#5D4037"
              initial={{ scaleY: 0, originY: 1 }}
              animate={{ scaleY: 1 }}
              style={{ transformOrigin: 'center bottom' }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          )}

          {/* Stage 0: seed */}
          {stageIndex === 0 && (
            <motion.ellipse
              cx="100" cy="285" rx="12" ry="10" fill="#2E7D32"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}

          {/* Canopy layers — appear progressively */}
          {stageIndex >= 2 && (
            <motion.ellipse
              cx="100" cy={300 - trunkHeight - 30 * canopyScale * 3}
              rx={55 * canopyScale} ry={45 * canopyScale}
              fill="#1B5E20"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 1, ease: 'backOut' }}
            />
          )}
          {stageIndex >= 3 && (
            <motion.ellipse
              cx="78" cy={300 - trunkHeight - 28 * canopyScale * 3.5}
              rx={42 * canopyScale} ry={36 * canopyScale}
              fill="#2E7D32"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 1.1, delay: 0.1, ease: 'backOut' }}
            />
          )}
          {stageIndex >= 3 && (
            <motion.ellipse
              cx="122" cy={300 - trunkHeight - 25 * canopyScale * 3.5}
              rx={42 * canopyScale} ry={36 * canopyScale}
              fill="#388E3C"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 1.1, delay: 0.15, ease: 'backOut' }}
            />
          )}
          {stageIndex >= 4 && (
            <motion.ellipse
              cx="100" cy={300 - trunkHeight - 35 * canopyScale * 4}
              rx={48 * canopyScale} ry={40 * canopyScale}
              fill="#43A047"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 1.2, delay: 0.2 }}
            />
          )}
          {stageIndex >= 5 && (
            <>
              <motion.ellipse
                cx="65" cy={300 - trunkHeight - 22 * canopyScale * 4.5}
                rx={38 * canopyScale} ry={32 * canopyScale}
                fill="#1B5E20"
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
              />
              <motion.ellipse
                cx="135" cy={300 - trunkHeight - 20 * canopyScale * 4.5}
                rx={38 * canopyScale} ry={32 * canopyScale}
                fill="#2E7D32"
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ duration: 1, delay: 0.35 }}
              />
            </>
          )}
          {stageIndex >= 6 && (
            <motion.ellipse
              cx="100" cy={300 - trunkHeight - 42 * canopyScale * 4.5}
              rx={52 * canopyScale} ry={44 * canopyScale}
              fill="#66BB6A"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ duration: 1.2, delay: 0.4 }}
            />
          )}

          {/* Golden glow overlay for high stages */}
          {showGlow && (
            <motion.ellipse
              cx="100" cy={300 - trunkHeight - 38 * canopyScale * 4}
              rx={55 * canopyScale} ry={45 * canopyScale}
              fill="rgba(212,175,55,0.12)"
              animate={{ opacity: [0.08, 0.2, 0.08] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          )}

          {/* Fruits on tree */}
          {showFruits && Array.from({ length: visibleFruits }).map((_, i) => {
            const angle = (i / 8) * Math.PI * 1.8 - 0.5;
            const r = 38 * canopyScale;
            const cx = 100 + r * Math.cos(angle) * 1.1;
            const cy = (300 - trunkHeight - 32 * canopyScale * 3.5) + r * Math.sin(angle) * 0.6;
            return (
              <motion.circle
                key={i} cx={cx} cy={cy} r={5}
                fill="#D4AF37"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [1, 1.1, 1], opacity: 1 }}
                transition={{ delay: i * 0.15, duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
              />
            );
          })}

          {/* Sparkles for illuminated stage */}
          {stageIndex >= 7 && [
            [80, 80], [120, 70], [70, 120], [130, 110], [100, 60],
          ].map(([x, y], i) => (
            <motion.circle
              key={`sp-${i}`} cx={x} cy={y} r={2}
              fill="#D4AF37"
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
            />
          ))}
        </motion.svg>
      </div>

      {/* Stage description */}
      <p className="text-xs text-center text-[#81C784] opacity-70 italic max-w-[180px]">
        {stage.description}
      </p>
    </div>
  );
}
