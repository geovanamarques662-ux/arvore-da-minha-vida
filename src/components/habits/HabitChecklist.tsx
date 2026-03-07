'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Habit } from '@/lib/types';
import { Check } from 'lucide-react';

interface HabitChecklistProps {
  habits: Habit[];
  onToggle: (id: string) => void;
}

const categoryColors: Record<string, string> = {
  health:     'border-[#43A047]',
  spirit:     'border-[#D4AF37]',
  mind:       'border-[#81C784]',
  body:       'border-[#2E7D32]',
  discipline: 'border-[#66BB6A]',
};

export default function HabitChecklist({ habits, onToggle }: HabitChecklistProps) {
  const completedCount = habits.filter((h) => h.completed).length;
  const totalPoints = habits.filter((h) => h.completed).reduce((s, h) => s + h.points, 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#81C784]">
          Hábitos do Dia
        </h2>
        <span className="text-xs text-[#A5D6A7] opacity-70">
          {completedCount}/{habits.length} · +{totalPoints}pts
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1 rounded-full bg-[#0F3D2E] overflow-hidden mb-2">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #2E7D32, #D4AF37)' }}
          animate={{ width: `${(completedCount / habits.length) * 100}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      <div className="flex flex-col gap-2">
        {habits.map((habit) => (
          <motion.button
            key={habit.id}
            onClick={() => onToggle(habit.id)}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 text-left w-full
              ${habit.completed
                ? 'bg-[#1B5E20]/40 border-[#2E7D32] shadow-[0_0_12px_rgba(46,125,50,0.25)]'
                : `bg-[#0F3D2E]/40 ${categoryColors[habit.category]} border-opacity-30 hover:bg-[#1B5E20]/20`
              }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300
              ${habit.completed ? 'border-[#D4AF37] bg-[#D4AF37]/20' : 'border-[#2E7D32]'}`}
            >
              <AnimatePresence>
                {habit.completed && (
                  <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  >
                    <Check size={11} className="text-[#D4AF37]" strokeWidth={3} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span className="text-base">{habit.icon}</span>
            <span className={`text-sm flex-1 transition-colors duration-300 ${
              habit.completed ? 'text-[#A5D6A7] line-through opacity-70' : 'text-[#DDEFE2]'
            }`}>
              {habit.label}
            </span>

            <span className={`text-xs px-2 py-0.5 rounded-full border transition-colors duration-300 ${
              habit.completed
                ? 'text-[#D4AF37] border-[#D4AF37]/40 bg-[#D4AF37]/10'
                : 'text-[#81C784] border-[#2E7D32]/40'
            }`}>
              +{habit.points}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
