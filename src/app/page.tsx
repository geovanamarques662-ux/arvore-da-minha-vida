'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Leaf, Star, TreePine } from 'lucide-react';

import Particles from '@/components/ui/Particles';
import MagicTree from '@/components/tree/MagicTree';
import HabitChecklist from '@/components/habits/HabitChecklist';
import MotivationalQuotes from '@/components/quotes/MotivationalQuotes';
import FruitRewards from '@/components/rewards/FruitRewards';
import FoodLog from '@/components/food/FoodLog';
import PhysicalGoals from '@/components/goals/PhysicalGoals';
import DreamBoard from '@/components/dreams/DreamBoard';

import { AppState, Meal, FruitRecord } from '@/lib/types';
import { loadState, saveState, resetDailyHabits } from '@/lib/store';
import { getTreeStage, getProgressToNextStage, TREE_STAGES, shouldEarnFruit, FRUIT_EMOJIS } from '@/lib/scoring';

export default function Home() {
  const [state, setState] = useState<AppState | null>(null);
  const [dreamImages, setDreamImages] = useState<string[]>([]);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showFruitNotif, setShowFruitNotif] = useState<string | null>(null);

  // Load state and dream images
  useEffect(() => {
    setState(loadState());
    fetch('/api/dreams')
      .then((r) => r.json())
      .then((data) => setDreamImages(data.images || []))
      .catch(() => setDreamImages([]));
  }, []);

  // Save state whenever it changes
  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  // Check for fruit rewards
  useEffect(() => {
    if (!state) return;
    const { earn, reason } = shouldEarnFruit(state.points, state.consecutiveDays);
    if (!earn) return;
    const alreadyEarned = state.fruits.some((f) => f.reason === reason);
    if (alreadyEarned) return;
    const fruit: FruitRecord = {
      id: crypto.randomUUID(),
      reason,
      earnedAt: new Date().toISOString(),
      emoji: FRUIT_EMOJIS[state.fruits.length % FRUIT_EMOJIS.length],
    };
    setState((prev) => prev ? { ...prev, fruits: [...prev.fruits, fruit] } : prev);
    setShowFruitNotif(reason);
    setTimeout(() => setShowFruitNotif(null), 4000);
  }, [state?.points, state?.consecutiveDays]);

  const toggleHabit = useCallback((id: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const habits = prev.habits.map((h) =>
        h.id === id ? { ...h, completed: !h.completed } : h
      );
      const pointsDelta = prev.habits.find((h) => h.id === id)
        ? (prev.habits.find((h) => h.id === id)!.completed ? -1 : 1) *
          prev.habits.find((h) => h.id === id)!.points
        : 0;
      const newPoints = Math.max(0, prev.points + pointsDelta);
      const newStage = TREE_STAGES.findIndex((s, i) =>
        newPoints >= s.minPoints && (i === TREE_STAGES.length - 1 || newPoints < TREE_STAGES[i + 1].minPoints)
      );
      return { ...prev, habits, points: newPoints, treeStage: Math.max(0, newStage) };
    });
  }, []);

  const addHabit = useCallback((habit: import('@/lib/types').Habit) => {
    setState((prev) => prev ? { ...prev, habits: [...prev.habits, habit] } : prev);
  }, []);

  const removeHabit = useCallback((id: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const habit = prev.habits.find((h) => h.id === id);
      const pointsDelta = habit?.completed ? -habit.points : 0;
      return {
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        points: Math.max(0, prev.points + pointsDelta),
      };
    });
  }, []);

  const updateHabit = useCallback((updated: import('@/lib/types').Habit) => {
    setState((prev) => {
      if (!prev) return prev;
      const old = prev.habits.find((h) => h.id === updated.id);
      // Adjust points if the habit was completed and points changed
      const pointsDelta = old?.completed ? updated.points - (old?.points ?? 0) : 0;
      return {
        ...prev,
        habits: prev.habits.map((h) => h.id === updated.id ? updated : h),
        points: Math.max(0, prev.points + pointsDelta),
      };
    });
  }, []);

  const addMeal = useCallback((meal: Meal) => {
    setState((prev) => prev ? { ...prev, meals: [...prev.meals, meal] } : prev);
  }, []);

  const removeMeal = useCallback((id: string) => {
    setState((prev) => prev ? { ...prev, meals: prev.meals.filter((m) => m.id !== id) } : prev);
  }, []);

  const handleReset = useCallback(() => {
    setState((prev) => prev ? resetDailyHabits(prev) : prev);
    setShowResetConfirm(false);
  }, []);

  const updateGoals = useCallback((goals: AppState['physicalGoals']) => {
    setState((prev) => prev ? { ...prev, physicalGoals: goals } : prev);
  }, []);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#071c14]">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[#81C784] text-sm tracking-widest uppercase"
        >
          A floresta desperta...
        </motion.div>
      </div>
    );
  }

  const currentStageConfig = getTreeStage(state.points);
  const progress = getProgressToNextStage(state.points);
  const stageIndex = TREE_STAGES.indexOf(currentStageConfig);
  const dailyProtein = state.meals.reduce((s, m) => s + m.protein, 0);
  const completedHabits = state.habits.filter((h) => h.completed).length;
  const allDone = completedHabits === state.habits.length;

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden" style={{
      background: 'radial-gradient(ellipse at 50% 0%, #0d2e1f 0%, #071c14 60%, #050f0a 100%)',
    }}>
      {/* Background particles */}
      <Particles />

      {/* Ambient light top */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse, rgba(46,125,50,0.08) 0%, transparent 70%)' }} />

      {/* Fruit notification */}
      <AnimatePresence>
        {showFruitNotif && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl text-sm text-[#D4AF37] border border-[#D4AF37]/30 flex items-center gap-2"
            style={{ background: 'rgba(10, 30, 20, 0.95)', backdropFilter: 'blur(12px)', boxShadow: '0 0 30px rgba(212,175,55,0.2)' }}
          >
            <span className="text-xl">🍎</span>
            Fruto conquistado: <strong>{showFruitNotif}</strong>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset confirm modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(5, 15, 10, 0.85)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="p-6 rounded-2xl max-w-xs w-full flex flex-col gap-4 text-center border border-[#2E7D32]/40"
              style={{ background: '#0a1f16' }}
            >
              <div className="text-3xl">🌙</div>
              <h3 className="font-playfair text-lg text-[#DDEFE2]">Encerrar o dia?</h3>
              <p className="text-xs text-[#81C784] opacity-70">
                Os hábitos serão desmarcados. Seu progresso e pontuação continuam salvos.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2 rounded-xl border border-[#2E7D32]/40 text-[#81C784] text-sm hover:bg-[#1B5E20]/20 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#1B5E20] to-[#2E7D32] text-[#DDEFE2] text-sm hover:opacity-90 transition-opacity"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">

        {/* ── Header ── */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-playfair text-2xl md:text-3xl text-[#DDEFE2]"
              style={{ textShadow: '0 0 30px rgba(129,199,132,0.3)' }}>
              A Árvore da Minha Vida
            </h1>
            <p className="text-xs text-[#81C784] opacity-60 mt-0.5 tracking-widest uppercase">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Daily completion badge */}
            {allDone && (
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-[#D4AF37] border border-[#D4AF37]/30 bg-[#D4AF37]/10"
                style={{ boxShadow: '0 0 15px rgba(212,175,55,0.2)' }}
              >
                Dia completo ✓
              </motion.div>
            )}

            {/* Streak */}
            {state.consecutiveDays > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-[#2E7D32]/40 bg-[#0F3D2E]/60 text-[#81C784]">
                <Leaf size={12} />
                {state.consecutiveDays} dias
              </div>
            )}

            {/* Reset day button */}
            <button
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-[#2E7D32]/30 text-[#81C784] hover:bg-[#1B5E20]/20 transition-colors"
            >
              <RefreshCw size={12} />
              Novo dia
            </button>
          </div>
        </header>

        {/* ── Quotes banner ── */}
        <div className="mb-8 border-y border-[#2E7D32]/20 py-3">
          <MotivationalQuotes />
        </div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT COLUMN: Tree + Stats ── */}
          <div className="flex flex-col gap-6">

            {/* Tree card */}
            <div className="rounded-2xl border border-[#2E7D32]/30 bg-[#0a1f16]/80 p-6 flex flex-col items-center gap-4 glow-green"
              style={{ backdropFilter: 'blur(10px)' }}>

              <MagicTree points={state.points} fruits={state.fruits} />

              {/* Points & progress */}
              <div className="w-full flex flex-col gap-2 mt-2">
                <div className="flex justify-between items-baseline">
                  <span className="shimmer font-playfair text-2xl font-bold">{state.points}</span>
                  <span className="text-[10px] text-[#81C784] opacity-60 uppercase tracking-widest">pontos de luz</span>
                </div>

                {/* Stage progress bar */}
                <div className="h-1.5 rounded-full bg-[#0F3D2E] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #2E7D32, #D4AF37)' }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-[#81C784] opacity-50">
                  <span>{currentStageConfig.label}</span>
                  {stageIndex < TREE_STAGES.length - 1 && (
                    <span>próx: {TREE_STAGES[stageIndex + 1]?.label}</span>
                  )}
                </div>
              </div>

              {/* Stats row */}
              <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-[#2E7D32]/20">
                {[
                  { icon: <TreePine size={12} />, label: 'Frutos', value: state.fruits.length },
                  { icon: <Star size={12} />, label: 'Dias', value: state.totalDaysCompleted },
                  { icon: <Leaf size={12} />, label: 'Seguidos', value: state.consecutiveDays },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="flex flex-col items-center gap-0.5">
                    <div className="text-[#81C784] opacity-60">{icon}</div>
                    <span className="text-sm font-semibold text-[#DDEFE2]">{value}</span>
                    <span className="text-[9px] text-[#81C784] opacity-50 uppercase tracking-wider">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fruit rewards */}
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#0a1f16]/80 p-5"
              style={{ backdropFilter: 'blur(10px)' }}>
              <FruitRewards fruits={state.fruits} consecutiveDays={state.consecutiveDays} />
            </div>

            {/* Dream Board */}
            <div className="rounded-2xl border border-[#D4AF37]/20 bg-[#0a1f16]/80 p-5 glow-gold"
              style={{ backdropFilter: 'blur(10px)' }}>
              <DreamBoard images={dreamImages} />
            </div>
          </div>

          {/* ── CENTER COLUMN: Habits ── */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-[#2E7D32]/30 bg-[#0a1f16]/80 p-5 flex-1"
              style={{ backdropFilter: 'blur(10px)' }}>
              <HabitChecklist
                habits={state.habits}
                onToggle={toggleHabit}
                onAdd={addHabit}
                onRemove={removeHabit}
                onUpdate={updateHabit}
              />
            </div>
          </div>

          {/* ── RIGHT COLUMN: Food + Goals ── */}
          <div className="flex flex-col gap-6">

            {/* Physical goals */}
            <div className="rounded-2xl border border-[#2E7D32]/30 bg-[#0a1f16]/80 p-5"
              style={{ backdropFilter: 'blur(10px)' }}>
              <PhysicalGoals
                goals={state.physicalGoals}
                dailyProtein={dailyProtein}
                onChange={updateGoals}
              />
            </div>

            {/* Food log */}
            <div className="rounded-2xl border border-[#2E7D32]/30 bg-[#0a1f16]/80 p-5"
              style={{ backdropFilter: 'blur(10px)' }}>
              <FoodLog
                meals={state.meals}
                onAdd={addMeal}
                onRemove={removeMeal}
              />
            </div>
          </div>

        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-[10px] text-[#81C784] opacity-30 tracking-widest uppercase">
          A semente cresce em silêncio. ✦ Com fé em Deus, tudo floresce.
        </footer>
      </div>
    </main>
  );
}
