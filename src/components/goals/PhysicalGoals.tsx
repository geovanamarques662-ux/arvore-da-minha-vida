'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PhysicalGoals as Goals } from '@/lib/types';
import { Edit3, Check } from 'lucide-react';

interface PhysicalGoalsProps {
  goals: Goals;
  dailyProtein: number;
  onChange: (goals: Goals) => void;
}

export default function PhysicalGoals({ goals, dailyProtein, onChange }: PhysicalGoalsProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goals);

  const proteinPct = Math.min(100, Math.round((dailyProtein / (goals.dailyProteinGoal || 1)) * 100));
  const weightDiff = goals.currentWeight - goals.targetWeight;
  const weightPct = goals.currentWeight > 0 && goals.targetWeight > 0
    ? Math.min(100, Math.max(0, Math.round((1 - weightDiff / (goals.currentWeight - goals.targetWeight + 0.001)) * 100)))
    : 0;
  const workoutPct = Math.min(100, Math.round((goals.workoutsDoneThisWeek / (goals.weeklyWorkoutGoal || 1)) * 100));

  const save = () => {
    onChange(draft);
    setEditing(false);
  };

  const Bar = ({ pct, color }: { pct: number; color: string }) => (
    <div className="h-1.5 rounded-full bg-[#0F3D2E] overflow-hidden mt-1">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#81C784]">
          Metas Físicas
        </h2>
        <button
          onClick={() => (editing ? save() : setEditing(true))}
          className="p-1.5 rounded-lg hover:bg-[#1B5E20]/30 text-[#81C784] transition-colors"
        >
          {editing ? <Check size={14} /> : <Edit3 size={14} />}
        </button>
      </div>

      {editing ? (
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: 'currentWeight',    label: 'Peso atual (kg)',       unit: '' },
            { key: 'targetWeight',     label: 'Peso meta (kg)',        unit: '' },
            { key: 'dailyProteinGoal', label: 'Meta proteína (g/dia)', unit: '' },
            { key: 'weeklyWorkoutGoal',label: 'Treinos por semana',    unit: '' },
            { key: 'workoutsDoneThisWeek', label: 'Treinos feitos (semana)', unit: '' },
          ].map(({ key, label }) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-[10px] text-[#81C784] opacity-70">{label}</label>
              <input
                type="number"
                value={draft[key as keyof Goals]}
                onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm outline-none focus:border-[#81C784]/60"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Weight */}
          <div>
            <div className="flex justify-between text-xs">
              <span className="text-[#DDEFE2]">Peso</span>
              <span className="text-[#81C784]">
                {goals.currentWeight > 0 ? `${goals.currentWeight}kg → ${goals.targetWeight}kg` : 'Não definido'}
              </span>
            </div>
            <Bar pct={weightPct} color="linear-gradient(90deg, #2E7D32, #81C784)" />
          </div>

          {/* Protein */}
          <div>
            <div className="flex justify-between text-xs">
              <span className="text-[#DDEFE2]">Proteína hoje</span>
              <span className={proteinPct >= 100 ? 'text-[#D4AF37]' : 'text-[#81C784]'}>
                {dailyProtein}g / {goals.dailyProteinGoal}g {proteinPct >= 100 ? '✓' : `(${proteinPct}%)`}
              </span>
            </div>
            <Bar pct={proteinPct} color={proteinPct >= 100 ? 'linear-gradient(90deg, #D4AF37, #FFD700)' : 'linear-gradient(90deg, #43A047, #66BB6A)'} />
          </div>

          {/* Weekly workouts */}
          <div>
            <div className="flex justify-between text-xs">
              <span className="text-[#DDEFE2]">Treinos na semana</span>
              <span className="text-[#81C784]">
                {goals.workoutsDoneThisWeek}/{goals.weeklyWorkoutGoal}
              </span>
            </div>
            <Bar pct={workoutPct} color="linear-gradient(90deg, #1B5E20, #43A047)" />
            <div className="flex gap-1 mt-2">
              {Array.from({ length: goals.weeklyWorkoutGoal }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 rounded-full transition-colors duration-300 ${
                    i < goals.workoutsDoneThisWeek ? 'bg-[#43A047]' : 'bg-[#0F3D2E]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
