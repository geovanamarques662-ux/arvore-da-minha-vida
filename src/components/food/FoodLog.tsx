'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Meal } from '@/lib/types';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface FoodLogProps {
  meals: Meal[];
  onAdd: (meal: Meal) => void;
  onRemove: (id: string) => void;
}

const EMPTY_FORM = {
  name: '', quantity: '', calories: '', protein: '', carbs: '', fat: '', time: '', notes: '',
};

export default function FoodLog({ meals, onAdd, onRemove }: FoodLogProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const handleAdd = () => {
    if (!form.name.trim()) return;
    const meal: Meal = {
      id: crypto.randomUUID(),
      name: form.name,
      quantity: form.quantity,
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      time: form.time || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      notes: form.notes,
    };
    onAdd(meal);
    setForm(EMPTY_FORM);
    setOpen(false);
  };

  const MacroCard = ({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) => (
    <div className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl bg-[#0F3D2E]/60 border border-[#2E7D32]/30 flex-1">
      <span className="text-xs text-[#81C784] opacity-70">{label}</span>
      <span className={`text-lg font-bold ${color}`}>{value}g</span>
      <span className="text-[10px] text-[#81C784] opacity-50">{unit}</span>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-[#81C784]">
        Alimentação do Dia
      </h2>

      {/* Macro summary */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl bg-[#0F3D2E]/60 border border-[#D4AF37]/30 col-span-2">
          <span className="text-xs text-[#D4AF37] opacity-80">Calorias</span>
          <span className="text-2xl font-bold text-[#D4AF37]">{totals.calories}</span>
          <span className="text-[10px] text-[#D4AF37] opacity-50">kcal</span>
        </div>
        <MacroCard label="Proteína" value={totals.protein} unit="prot" color="text-[#81C784]" />
        <MacroCard label="Carboidratos" value={totals.carbs} unit="carb" color="text-[#A5D6A7]" />
        <MacroCard label="Gorduras" value={totals.fat} unit="gord" color="text-[#66BB6A]" />
      </div>

      {/* Meal list */}
      <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
        <AnimatePresence>
          {meals.map((meal) => (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#0F3D2E]/50 border border-[#2E7D32]/20 group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#DDEFE2] truncate">{meal.name}</p>
                <p className="text-[10px] text-[#81C784] opacity-60">
                  {meal.time} · {meal.quantity} · {meal.calories}kcal · P:{meal.protein}g C:{meal.carbs}g G:{meal.fat}g
                </p>
              </div>
              <button
                onClick={() => onRemove(meal.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-red-900/30 text-red-400"
              >
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add form toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 justify-center py-2 rounded-xl border border-[#2E7D32]/40 text-[#81C784] text-xs hover:bg-[#1B5E20]/20 transition-all"
      >
        {open ? <ChevronUp size={14} /> : <Plus size={14} />}
        {open ? 'Cancelar' : 'Adicionar refeição'}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 pt-1">
              {[
                { key: 'name', placeholder: 'Alimento', type: 'text' },
                { key: 'quantity', placeholder: 'Quantidade (ex: 150g)', type: 'text' },
                { key: 'time', placeholder: 'Horário (ex: 12:30)', type: 'text' },
              ].map(({ key, placeholder, type }) => (
                <input
                  key={key}
                  type={type}
                  placeholder={placeholder}
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm placeholder-[#81C784]/40 outline-none focus:border-[#81C784]/60"
                />
              ))}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'calories', placeholder: 'Calorias (kcal)' },
                  { key: 'protein', placeholder: 'Proteína (g)' },
                  { key: 'carbs', placeholder: 'Carboidrato (g)' },
                  { key: 'fat', placeholder: 'Gordura (g)' },
                ].map(({ key, placeholder }) => (
                  <input
                    key={key}
                    type="number"
                    placeholder={placeholder}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm placeholder-[#81C784]/40 outline-none focus:border-[#81C784]/60"
                  />
                ))}
              </div>
              <input
                type="text"
                placeholder="Observações (opcional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#0F3D2E]/80 border border-[#2E7D32]/40 text-[#DDEFE2] text-sm placeholder-[#81C784]/40 outline-none focus:border-[#81C784]/60"
              />
              <button
                onClick={handleAdd}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-[#2E7D32] to-[#43A047] text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Salvar refeição
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
