'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { getStageIndex, TREE_STAGES } from '@/lib/scoring';
import { FruitRecord } from '@/lib/types';

interface MagicTreeProps {
  points: number;
  fruits: FruitRecord[];
}

// Per stage: [trunkTopY, canopyRadius, trunkHalfWidthBase, trunkHalfWidthTop]
const STAGE_PARAMS = [
  [285, 0,  0,   0  ], // 0 seed
  [265, 0,  0,   0  ], // 1 sprout
  [244, 20, 3.5, 2  ], // 2 muda
  [220, 30, 5,   3  ], // 3 arvore-pequena
  [195, 42, 6.5, 4  ], // 4 arvore-jovem
  [168, 54, 8,   5  ], // 5 arvore-forte
  [146, 63, 9.5, 6  ], // 6 arvore-frondosa
  [128, 70, 11,  7  ], // 7 arvore-iluminada
  [114, 75, 12,  7.5], // 8 arvore-com-frutos
  [100, 80, 13,  8  ], // 9 arvore-exuberante
] as const;

// Canopy layers relative to canopy center (cc).
// [dxFactor, dyFactor, rxFactor, ryFactor, fill, minStage]
// position = (cc.x + dx*r, cc.y + dy*r), size = (rx*r, ry*r)
const CANOPY_LAYERS: [number, number, number, number, string, number][] = [
  // Base cluster (darkest)
  [-0.55, +0.65, 0.54, 0.43, '#1B5E20', 2],
  [+0.55, +0.63, 0.54, 0.43, '#1B5E20', 2],
  [  0,   +0.42, 0.50, 0.40, '#1B5E20', 2],
  // Mid cluster
  [  0,   +0.18, 0.74, 0.60, '#2E7D32', 3],
  [-0.53, +0.14, 0.46, 0.38, '#1B5E20', 3],
  [+0.53, +0.12, 0.46, 0.38, '#1B5E20', 3],
  // Upper cluster
  [  0,   -0.22, 0.68, 0.54, '#388E3C', 4],
  [-0.48, -0.26, 0.40, 0.32, '#2E7D32', 4],
  [+0.48, -0.28, 0.40, 0.32, '#2E7D32', 4],
  // Top cluster
  [  0,   -0.58, 0.58, 0.46, '#43A047', 5],
  [-0.42, -0.62, 0.34, 0.28, '#388E3C', 5],
  [+0.42, -0.64, 0.34, 0.28, '#388E3C', 5],
  // Peak
  [  0,   -0.90, 0.44, 0.36, '#66BB6A', 6],
  // Bright tip
  [  0,   -1.18, 0.30, 0.24, '#81C784', 7],
];

// Fruit positions: [dxFactor, dyFactor] relative to canopy center + radius
const FRUIT_POS: [number, number][] = [
  [-0.48, +0.55], [+0.46, +0.50], [-0.22, +0.30],
  [+0.25, +0.25], [-0.55, +0.10], [+0.52, +0.08],
  [  0,   +0.48], [-0.35, -0.05], [+0.36, -0.08],
  [-0.28, -0.40], [+0.30, -0.42], [  0,   -0.62],
];

// Star sparkle positions [x, y] absolute
const SPARKLES = [
  [82, 85], [138, 80], [72, 115], [148, 108], [110, 62],
  [88, 138], [132, 132], [110, 168],
];

export default function MagicTree({ points, fruits }: MagicTreeProps) {
  const si = getStageIndex(points); // stage index
  const stage = TREE_STAGES[si];

  const [trunkTopY, canopyR, hwBase, hwTop] = STAGE_PARAMS[si];
  const groundY = 290;
  const CX = 110;

  // Canopy center
  const ccX = CX;
  const ccY = trunkTopY - canopyR * 0.48;

  const showGlow   = si >= 7;
  const showFruits = si >= 6;
  const fruitCount = [0, 0, 0, 0, 0, 0, 3, 5, 8, 12][si];

  // Trunk path: slight S-curve, tapers toward top
  const mkTrunk = () => {
    if (si < 2) return '';
    const b = groundY;
    const t = trunkTopY;
    const mid = (b + t) / 2;
    return [
      `M ${CX - hwBase} ${b}`,
      `C ${CX - hwBase - 1} ${mid} ${CX - hwTop + 1} ${mid} ${CX - hwTop} ${t}`,
      `L ${CX + hwTop} ${t}`,
      `C ${CX + hwTop + 1} ${mid} ${CX + hwBase + 1} ${mid} ${CX + hwBase} ${b}`,
      'Z',
    ].join(' ');
  };

  // Branch paths from mid-trunk to canopy sides (stage 4+)
  const mkBranch = (dir: 1 | -1) => {
    const bx = CX + dir * hwBase * 0.5;
    const by = trunkTopY + (groundY - trunkTopY) * 0.42;
    const ex = CX + dir * canopyR * 0.72;
    const ey = ccY + canopyR * 0.10;
    return `M ${bx} ${by} C ${bx + dir * canopyR * 0.3} ${by - 15} ${ex} ${ey + 10} ${ex} ${ey}`;
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {/* Stage label */}
      <AnimatePresence mode="wait">
        <motion.span
          key={stage.label}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#81C784] opacity-80"
        >
          {stage.label}
        </motion.span>
      </AnimatePresence>

      {/* SVG container */}
      <div className="relative" style={{ width: 220, height: 306 }}>

        {/* Ambient glow div (behind SVG) */}
        {showGlow && (
          <motion.div
            animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.07, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute rounded-full blur-3xl pointer-events-none"
            style={{
              width: 200, height: 200,
              left: 10, top: 20,
              background: 'radial-gradient(ellipse, rgba(129,199,132,0.38) 0%, transparent 70%)',
            }}
          />
        )}

        <motion.svg
          viewBox="0 0 220 306"
          width={220}
          height={306}
          animate={{ rotate: si >= 2 ? [0, 0.7, -0.7, 0] : 0 }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#3E2723" />
              <stop offset="30%"  stopColor="#6D4C41" />
              <stop offset="55%"  stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#4E342E" />
            </linearGradient>
            <radialGradient id="fruitGrad" cx="38%" cy="32%" r="62%">
              <stop offset="0%"   stopColor="#FFF59D" />
              <stop offset="100%" stopColor="#C9A227" />
            </radialGradient>
            <radialGradient id="glowHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#81C784" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#81C784" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ── Ground ── */}
          <ellipse cx={CX} cy={294} rx={72} ry={11} fill="#071c14" />
          <ellipse cx={CX} cy={291} rx={58} ry={7.5} fill="#0F3D2E" opacity="0.9" />
          <ellipse cx={CX} cy={287} rx={40} ry={4.5} fill="#1B5E20" opacity="0.4" />

          {/* ══ STAGE 0: SEED ══ */}
          {si === 0 && (
            <motion.g
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Soil pile */}
              <ellipse cx={CX} cy={284} rx={20} ry={5} fill="#2d5a27" opacity="0.7" />
              {/* Seed body */}
              <ellipse cx={CX} cy={278} rx={13} ry={9.5} fill="#5D4037" />
              <ellipse cx={CX} cy={276} rx={10} ry={7} fill="#795548" opacity="0.55" />
              {/* Seed texture */}
              <path d="M 104 274 Q 110 278 116 274" stroke="#6D4C41" strokeWidth="1" fill="none" />
              <path d="M 106 277 Q 110 280 114 277" stroke="#6D4C41" strokeWidth="0.8" fill="none" />
              {/* Tiny crack sprout */}
              <path d="M 110 270 Q 110 263 110 258" stroke="#4CAF50" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <motion.path
                d="M 110 262 C 104 257 99 252 101 247"
                stroke="#66BB6A" strokeWidth="2" fill="none" strokeLinecap="round"
                animate={{ rotate: [-6, 6, -6] }}
                style={{ transformOrigin: '110px 262px' }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
            </motion.g>
          )}

          {/* ══ STAGE 1: SPROUT ══ */}
          {si === 1 && (
            <motion.g
              animate={{ rotate: [0, 1.2, -1.2, 0] }}
              style={{ transformOrigin: `${CX}px ${groundY}px` }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Stem */}
              <path
                d={`M ${CX} ${groundY} Q ${CX - 1} 256 ${CX} 248`}
                stroke="#388E3C" strokeWidth="4" fill="none" strokeLinecap="round"
              />
              {/* Left leaf */}
              <motion.path
                d={`M ${CX} 260 C 97 254 88 246 91 239 C 94 233 107 240 ${CX} 252`}
                fill="#4CAF50"
                animate={{ rotate: [-5, 2, -5] }}
                style={{ transformOrigin: `${CX}px 255px` }}
                transition={{ duration: 3.2, repeat: Infinity }}
              />
              {/* Right leaf */}
              <motion.path
                d={`M ${CX} 260 C 123 254 132 246 129 239 C 126 233 113 240 ${CX} 252`}
                fill="#81C784"
                animate={{ rotate: [5, -2, 5] }}
                style={{ transformOrigin: `${CX}px 255px` }}
                transition={{ duration: 3.2, repeat: Infinity }}
              />
              {/* Leaf veins */}
              <path d={`M ${CX} 252 Q 103 250 97 244`} stroke="#2E7D32" strokeWidth="0.9" fill="none" opacity="0.6" />
              <path d={`M ${CX} 252 Q 117 250 123 244`} stroke="#2E7D32" strokeWidth="0.9" fill="none" opacity="0.6" />
              {/* Tip */}
              <ellipse cx={CX} cy={247} rx={4} ry={5} fill="#A5D6A7" />
            </motion.g>
          )}

          {/* ══ STAGES 2-9: Full tree ══ */}
          {si >= 2 && (
            <>
              {/* Roots (stage 3+) */}
              {si >= 3 && (
                <g opacity="0.85">
                  <path d={`M ${CX - hwBase + 1} ${groundY - 4} C ${CX - 16} ${groundY - 2} ${CX - 30} ${groundY + 2} ${CX - 42} ${groundY}`}
                    stroke="#4E342E" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <path d={`M ${CX + hwBase - 1} ${groundY - 4} C ${CX + 16} ${groundY - 2} ${CX + 30} ${groundY + 2} ${CX + 42} ${groundY}`}
                    stroke="#4E342E" strokeWidth="3" fill="none" strokeLinecap="round" />
                  {si >= 5 && (
                    <>
                      <path d={`M ${CX - hwBase} ${groundY - 1} C ${CX - 12} ${groundY + 4} ${CX - 22} ${groundY + 8} ${CX - 30} ${groundY + 6}`}
                        stroke="#3E2723" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                      <path d={`M ${CX + hwBase} ${groundY - 1} C ${CX + 12} ${groundY + 4} ${CX + 22} ${groundY + 8} ${CX + 30} ${groundY + 6}`}
                        stroke="#3E2723" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                    </>
                  )}
                </g>
              )}

              {/* Trunk */}
              <motion.path
                d={mkTrunk()}
                fill="url(#trunkGrad)"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{ transformOrigin: `${CX}px ${groundY}px` }}
                transition={{ duration: 1.3, ease: 'easeOut' }}
              />

              {/* Trunk highlight line */}
              <motion.path
                d={`M ${CX - hwTop + 1.5} ${trunkTopY + 4} C ${CX - hwTop} ${trunkTopY + (groundY - trunkTopY) * 0.5} ${CX - hwBase + 3} ${groundY - 20} ${CX - hwBase + 3} ${groundY - 4}`}
                stroke="#A1887F"
                strokeWidth="1.2"
                fill="none"
                opacity="0.38"
                strokeLinecap="round"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{ transformOrigin: `${CX}px ${groundY}px` }}
                transition={{ duration: 1.3, ease: 'easeOut' }}
              />

              {/* Branches (stage 4+) */}
              {si >= 4 && (
                <g stroke="#5D4037" fill="none" strokeLinecap="round">
                  <path d={mkBranch(-1)} strokeWidth={si >= 6 ? 2.5 : 1.8} opacity="0.85" />
                  <path d={mkBranch(+1)} strokeWidth={si >= 6 ? 2.5 : 1.8} opacity="0.85" />
                  {si >= 6 && (
                    <>
                      <path
                        d={`M ${CX - hwTop * 0.8} ${trunkTopY + 4} C ${CX - canopyR * 0.2} ${ccY + canopyR * 0.05} ${CX - canopyR * 0.2} ${ccY - canopyR * 0.28} ${CX - canopyR * 0.15} ${ccY - canopyR * 0.35}`}
                        strokeWidth="1.8" opacity="0.7"
                      />
                      <path
                        d={`M ${CX + hwTop * 0.8} ${trunkTopY + 4} C ${CX + canopyR * 0.2} ${ccY + canopyR * 0.05} ${CX + canopyR * 0.2} ${ccY - canopyR * 0.28} ${CX + canopyR * 0.15} ${ccY - canopyR * 0.35}`}
                        strokeWidth="1.8" opacity="0.7"
                      />
                    </>
                  )}
                </g>
              )}

              {/* Canopy layers */}
              {CANOPY_LAYERS
                .filter(([,,,, , minS]) => si >= minS)
                .map(([dx, dy, rxF, ryF, fill, minS], i) => {
                  const ex = ccX + dx * canopyR;
                  const ey = ccY + dy * canopyR;
                  const rx = rxF * canopyR;
                  const ry = ryF * canopyR;
                  return (
                    <motion.ellipse
                      key={`cl-${i}-${minS}`}
                      cx={ex} cy={ey} rx={rx} ry={ry}
                      fill={fill}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      style={{ transformOrigin: `${ex}px ${ey}px` }}
                      transition={{ duration: 0.7, delay: i * 0.04, ease: 'backOut' }}
                    />
                  );
                })
              }

              {/* Golden glow halo (stage 7+) */}
              {si >= 7 && (
                <motion.ellipse
                  cx={ccX} cy={ccY - canopyR * 0.25}
                  rx={canopyR * 0.8} ry={canopyR * 0.65}
                  fill="url(#glowHalo)"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 3.5, repeat: Infinity }}
                />
              )}

              {/* Golden dust (stage 8+) */}
              {si >= 8 && (
                <motion.ellipse
                  cx={ccX} cy={ccY - canopyR * 0.9}
                  rx={canopyR * 0.32} ry={canopyR * 0.26}
                  fill="rgba(212,175,55,0.15)"
                  animate={{ opacity: [0.1, 0.35, 0.1] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
              )}

              {/* Fruits */}
              {showFruits && FRUIT_POS.slice(0, fruitCount).map(([dx, dy], i) => {
                const fx = ccX + dx * canopyR;
                const fy = ccY + dy * canopyR;
                return (
                  <motion.g key={`fr-${i}`}>
                    {/* Stem */}
                    <line x1={fx} y1={fy - 7} x2={fx} y2={fy - 4} stroke="#2E7D32" strokeWidth="1.3" />
                    {/* Fruit */}
                    <motion.circle
                      cx={fx} cy={fy} r={5}
                      fill="url(#fruitGrad)"
                      style={{ filter: 'drop-shadow(0 0 3px rgba(212,175,55,0.5))' }}
                      initial={{ scale: 0 }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ delay: i * 0.1, duration: 0.4, repeat: Infinity, repeatDelay: 2 + i * 0.4 }}
                    />
                    {/* Highlight */}
                    <circle cx={fx - 1.8} cy={fy - 1.8} r={1.6} fill="rgba(255,255,255,0.55)" />
                  </motion.g>
                );
              })}

              {/* Sparkles (stage 7+) */}
              {si >= 7 && SPARKLES.slice(0, si >= 9 ? 8 : 5).map(([sx, sy], i) => (
                <motion.g key={`sp-${i}`}>
                  {/* 4-pointed star */}
                  <motion.path
                    d={`M ${sx} ${sy - 3} L ${sx + 0.8} ${sy - 0.8} L ${sx + 3} ${sy} L ${sx + 0.8} ${sy + 0.8} L ${sx} ${sy + 3} L ${sx - 0.8} ${sy + 0.8} L ${sx - 3} ${sy} L ${sx - 0.8} ${sy - 0.8} Z`}
                    fill="#D4AF37"
                    animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1.2, 0.4] }}
                    style={{ transformOrigin: `${sx}px ${sy}px` }}
                    transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.42 }}
                  />
                </motion.g>
              ))}
            </>
          )}
        </motion.svg>
      </div>

      {/* Stage description */}
      <p className="text-[11px] text-center text-[#81C784] opacity-65 italic max-w-[180px] leading-relaxed">
        {stage.description}
      </p>
    </div>
  );
}
