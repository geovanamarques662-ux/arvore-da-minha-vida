import { Habit } from './types';

export const DEFAULT_HABITS: Habit[] = [
  { id: 'treino',       label: 'Treino',                  points: 15, icon: '💪', completed: false, category: 'body' },
  { id: 'oracao',       label: 'Oração',                  points: 10, icon: '🙏', completed: false, category: 'spirit' },
  { id: 'gratidao',     label: 'Gratidão',                points: 8,  icon: '✨', completed: false, category: 'spirit' },
  { id: 'agua',         label: 'Beber água (2L+)',         points: 8,  icon: '💧', completed: false, category: 'health' },
  { id: 'alimentacao',  label: 'Alimentação alinhada',     points: 12, icon: '🥗', completed: false, category: 'health' },
  { id: 'proteina',     label: 'Bater meta de proteína',   points: 10, icon: '🥩', completed: false, category: 'health' },
  { id: 'estudar',      label: 'Estudar',                 points: 10, icon: '📚', completed: false, category: 'mind' },
  { id: 'foco',         label: 'Trabalhar com foco',      points: 12, icon: '🎯', completed: false, category: 'discipline' },
  { id: 'dormir',       label: 'Dormir bem',              points: 8,  icon: '🌙', completed: false, category: 'health' },
  { id: 'prioridades',  label: 'Cumprir prioridades do dia', points: 12, icon: '📋', completed: false, category: 'discipline' },
  { id: 'calma',        label: 'Agir com calma (sem ansiedade)', points: 8, icon: '🍃', completed: false, category: 'spirit' },
  { id: 'constancia',   label: 'Agir com constância',     points: 10, icon: '🌱', completed: false, category: 'discipline' },
];
