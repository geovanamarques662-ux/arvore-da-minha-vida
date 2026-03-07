'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';

interface DreamBoardProps {
  images: string[];
}

export default function DreamBoard({ images }: DreamBoardProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const t = setInterval(next, 7000);
    return () => clearInterval(t);
  }, [images.length, next]);

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-52 rounded-2xl border border-[#2E7D32]/30 bg-[#0F3D2E]/30">
        <ImageOff size={28} className="text-[#81C784] opacity-40" />
        <p className="text-xs text-[#81C784] opacity-50 italic text-center px-4">
          Adicione suas imagens na pasta<br />
          <code className="text-[#D4AF37]/70">public/quadro-dos-sonhos/</code>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-[#D4AF37]">
        Quadro dos Sonhos
      </h2>

      <div className="relative overflow-hidden rounded-2xl"
        style={{
          height: 220,
          boxShadow: '0 0 30px rgba(212,175,55,0.12), inset 0 0 0 1px rgba(212,175,55,0.15)',
        }}
      >
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.img
            key={images[current]}
            src={images[current]}
            alt="Quadro dos sonhos"
            className="absolute inset-0 w-full h-full object-cover"
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0, scale: 1.05 }),
              center: { x: 0, opacity: 1, scale: 1 },
              exit: (d: number) => ({ x: d > 0 ? '-100%' : '100%', opacity: 0, scale: 0.97 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 1.2, ease: [0.43, 0.13, 0.23, 0.96] }}
          />
        </AnimatePresence>

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/60 via-transparent to-transparent pointer-events-none" />

        {/* Golden frame border */}
        <div className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(212,175,55,0.2)' }} />

        {/* Navigation */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-[#0F3D2E]/70 border border-[#2E7D32]/40 text-[#81C784] hover:bg-[#1B5E20]/80 transition-all"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-[#0F3D2E]/70 border border-[#2E7D32]/40 text-[#81C784] hover:bg-[#1B5E20]/80 transition-all"
            >
              <ChevronRight size={14} />
            </button>
          </>
        )}

        {/* Dot indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i); }}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-4 h-1.5 bg-[#D4AF37]'
                    : 'w-1.5 h-1.5 bg-[#81C784]/40 hover:bg-[#81C784]/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-[10px] text-[#D4AF37] opacity-50 italic tracking-wide">
        ✦ Portal para o seu futuro ✦
      </p>
    </div>
  );
}
