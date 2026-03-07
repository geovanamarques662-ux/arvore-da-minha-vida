'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Habit } from '@/lib/types';
import { Check, Pencil, Plus, Trash2, X, GripVertical } from 'lucide-react';

interface HabitChecklistProps {
  habits: Habit[];
  onToggle: (id: string) => void;
  onAdd: (habit: Habit) => void;
  onRemove: (id: string) => void;
  onUpdate: (habit: Habit) => void;
}

const categoryColors: Record<string, string> = {
  health:     'border-[#43A047]',
  spirit:     'border-[#D4AF37]',
  mind:       'border-[#81C784]',
  body:       'border-[#2E7D32]',
  discipline: 'border-[#66BB6A]',
};

const CATEGORY_LABELS: Record<string, string> = {
  health:     'Saúde',
  spirit:     'Espírito',
  mind:       'Mente',
  body:       'Corpo',
  discipline: 'Disciplina',
};

const ICONS = ['🌱', '💪', '🙏', '✨', '💧', '🥗', '🥩', '📚', '🎯', '🌙', '📋', '🍃', '🔥', '🧘', '❤️', '🌿', '⭐', '🦋', '🌸', '🏃'];

const EMPTY_FORM = { label: '', icon: '🌱', points: '10', category: 'discipline' as Habit['category'] };

export default function HabitChecklist({ habits, onToggle, onAdd, onRemove, onUpdate }: HabitChecklistProps) {
  const [editing, setEditing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const completedCount = habits.filter((h) => h.completed).length;
  const totalPoints = habits.filter((h) => h.completed).reduce((s, h) => s + h.points, 0);

  const handleAdd = () => {
    if (!form.label.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      label: form.label.trim(),
      icon: form.icon,
      points: Math.max(1, Number(form.points) || 10),
      category: form.category,
      completed: false,
    });
    setForm(EMPTY_FORM);
    setShowAddForm(false);
  };

  const startEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setForm({ label: habit.label, icon: habit.icon, points: String(habit.points), category: habit.category });
  };

  const saveEdit = () => {
    if (!editingHabit || !form.label.trim()) return;
    onUpdate({
      ...editingHabit,
      label: form.label.trim(),
      icon: form.icon,
      points: Math.max(1, Number(form.points) || 10),
      category: form.category,
    });
    setEditingHabit(null);
    setForm(EMPTY_FORM);
  };

  const cancelEdit = () => {
    setEditingHabit(null);
    setShowAddForm(false);
    setForm(EMPTY_FORM);
  };

  const HabitForm = ({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) => (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="flex flex-col gap-2 p-3 rounded-xl bg-[#071c14]/80 border border-[#2E7D32]/40 mb-1">
        {/* Icon picker */}
        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#2E7D32]/20">
          {ICONS.map((icon) => (
            <button
              key={icon}
              onClick={() => setForm({ ...form, icon })}
              className={`text-base w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                form.icon === icon ? 'bg-[#2E7D32]/60 ring-1 ring-[#81C784]' : 'hover:bg-[#1B5E20]/40'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>

        {/* Label */}
        <input
          type="text"
          placeholder="Nome do hábito"
          value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && onSave()}
          autoFocus
          className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm placeholder-[#81C784]/40 outline-none focus:border-[#81C784]/60"
        />

        <div className="grid grid-cols-2 gap-2">
          {/* Points */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-[#81C784] opacity-60">Pontos</label>
            <input
              type="number"
              min={1}
              max={50}
              value={form.points}
              onChange={(e) => setForm({ ...form, points: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm outline-none focus:border-[#81C784]/60"
            />
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-[#81C784] opacity-60">Categoria</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Habit['category'] })}
              className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm outline-none focus:border-[#81C784]/60"
            >
              {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            onClick={onCancel}
            className="flex-1 py-1.5 rounded-xl border border-[#2E7D32]/40 text-[#81C784] text-xs hover:bg-[#1B5E20]/20 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onSave}
            className="flex-1 py-1.5 rounded-xl bg-gradient-to-r from-[#2E7D32] to-[#43A047] text-white text-xs font-medium hover:opacity-90 transition-opacity"
          >
            Salvar
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-[#81C784]">
          Hábitos do Dia
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#A5D6A7] opacity-70">
            {completedCount}/{habits.length} · +{totalPoints}pts
          </span>
          <button
            onClick={() => { setEditing(!editing); setShowAddForm(false); setEditingHabit(null); }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${
              editing
                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                : 'border border-[#2E7D32]/40 text-[#81C784] hover:bg-[#1B5E20]/20'
            }`}
          >
            {editing ? <X size={11} /> : <Pencil size={11} />}
            {editing ? 'Pronto' : 'Editar'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 rounded-full bg-[#0F3D2E] overflow-hidden mb-2">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #2E7D32, #D4AF37)' }}
          animate={{ width: `${habits.length > 0 ? (completedCount / habits.length) * 100 : 0}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      {/* Habit list */}
      <div className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {habits.map((habit) => (
            <motion.div
              key={habit.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Edit form inline */}
              <AnimatePresence>
                {editingHabit?.id === habit.id && (
                  <HabitForm onSave={saveEdit} onCancel={cancelEdit} />
                )}
              </AnimatePresence>

              {editingHabit?.id !== habit.id && (
                <div className={`flex items-center gap-3 px-3 py-3 rounded-xl border transition-all duration-300
                  ${habit.completed && !editing
                    ? 'bg-[#1B5E20]/40 border-[#2E7D32] shadow-[0_0_12px_rgba(46,125,50,0.25)]'
                    : `bg-[#0F3D2E]/40 ${categoryColors[habit.category]} border-opacity-30`
                  }`}
                >
                  {/* Drag handle in edit mode */}
                  {editing && (
                    <GripVertical size={14} className="text-[#81C784] opacity-30 flex-shrink-0 cursor-grab" />
                  )}

                  {/* Checkbox — disabled in edit mode */}
                  <button
                    onClick={() => !editing && onToggle(habit.id)}
                    disabled={editing}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300
                      ${habit.completed && !editing ? 'border-[#D4AF37] bg-[#D4AF37]/20' : 'border-[#2E7D32]'}
                      ${editing ? 'opacity-40 cursor-default' : 'cursor-pointer hover:border-[#81C784]'}`}
                  >
                    <AnimatePresence>
                      {habit.completed && !editing && (
                        <motion.div
                          initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        >
                          <Check size={11} className="text-[#D4AF37]" strokeWidth={3} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>

                  <span className="text-base flex-shrink-0">{habit.icon}</span>

                  <span
                    className={`text-sm flex-1 transition-colors duration-300 ${
                      habit.completed && !editing ? 'text-[#A5D6A7] line-through opacity-70' : 'text-[#DDEFE2]'
                    }`}
                  >
                    {habit.label}
                  </span>

                  {editing ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEdit(habit)}
                        className="p-1.5 rounded-lg hover:bg-[#2E7D32]/30 text-[#81C784] transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => onRemove(habit.id)}
                        className="p-1.5 rounded-lg hover:bg-red-900/30 text-red-400 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full border transition-colors duration-300 flex-shrink-0 ${
                      habit.completed
                        ? 'text-[#D4AF37] border-[#D4AF37]/40 bg-[#D4AF37]/10'
                        : 'text-[#81C784] border-[#2E7D32]/40'
                    }`}>
                      +{habit.points}
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add habit */}
      {editing && (
        <>
          <AnimatePresence>
            {showAddForm && (
              <HabitForm onSave={handleAdd} onCancel={cancelEdit} />
            )}
          </AnimatePresence>

          {!showAddForm && !editingHabit && (
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 justify-center py-2.5 rounded-xl border border-dashed border-[#2E7D32]/50 text-[#81C784] text-xs hover:bg-[#1B5E20]/20 hover:border-[#81C784]/50 transition-all"
            >
              <Plus size={13} />
              Adicionar hábito
            </motion.button>
          )}
        </>
      )}
    </div>
  );
}
