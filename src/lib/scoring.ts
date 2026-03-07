import { TreeStage } from './types';

export interface StageConfig {
  stage: TreeStage;
  label: string;
  minPoints: number;
  maxPoints: number;
  description: string;
}

export const TREE_STAGES: StageConfig[] = [
  { stage: 'semente',         label: 'Semente',           minPoints: 0,    maxPoints: 49,   description: 'Tudo começa aqui.' },
  { stage: 'broto',           label: 'Broto',             minPoints: 50,   maxPoints: 119,  description: 'A vida desperta.' },
  { stage: 'muda',            label: 'Muda',              minPoints: 120,  maxPoints: 249,  description: 'Crescendo com constância.' },
  { stage: 'arvore-pequena',  label: 'Árvore Pequena',    minPoints: 250,  maxPoints: 449,  description: 'Raízes se firmam.' },
  { stage: 'arvore-jovem',    label: 'Árvore Jovem',      minPoints: 450,  maxPoints: 699,  description: 'Florescendo aos poucos.' },
  { stage: 'arvore-forte',    label: 'Árvore Forte',      minPoints: 700,  maxPoints: 999,  description: 'Primeiro fruto a caminho.' },
  { stage: 'arvore-frondosa', label: 'Árvore Frondosa',   minPoints: 1000, maxPoints: 1499, description: 'Abundância visível.' },
  { stage: 'arvore-iluminada',label: 'Árvore Iluminada',  minPoints: 1500, maxPoints: 1999, description: 'Luz e propósito.' },
  { stage: 'arvore-com-frutos',label:'Árvore com Frutos', minPoints: 2000, maxPoints: 2999, description: 'Colheita da disciplina.' },
  { stage: 'arvore-exuberante',label:'Árvore Exuberante', minPoints: 3000, maxPoints: Infinity, description: 'Vida plena e florescida.' },
];

export function getTreeStage(points: number): StageConfig {
  for (let i = TREE_STAGES.length - 1; i >= 0; i--) {
    if (points >= TREE_STAGES[i].minPoints) {
      return TREE_STAGES[i];
    }
  }
  return TREE_STAGES[0];
}

export function getStageIndex(points: number): number {
  for (let i = TREE_STAGES.length - 1; i >= 0; i--) {
    if (points >= TREE_STAGES[i].minPoints) return i;
  }
  return 0;
}

export function getProgressToNextStage(points: number): number {
  const currentStage = getTreeStage(points);
  if (currentStage.maxPoints === Infinity) return 100;
  const range = currentStage.maxPoints - currentStage.minPoints;
  const progress = points - currentStage.minPoints;
  return Math.min(100, Math.round((progress / range) * 100));
}

export function shouldEarnFruit(points: number, consecutiveDays: number): { earn: boolean; reason: string } {
  if (consecutiveDays >= 7) return { earn: true, reason: '7 dias consecutivos' };
  if (consecutiveDays >= 3) return { earn: true, reason: '3 dias de constância' };
  if (points >= 700 && points < 710) return { earn: true, reason: 'Primeiro marco de ouro' };
  if (points >= 1000 && points < 1015) return { earn: true, reason: 'Mil pontos de luz' };
  if (points >= 2000 && points < 2020) return { earn: true, reason: 'Árvore florida' };
  return { earn: false, reason: '' };
}

export const FRUIT_EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🫐', '🍒', '🥭', '🍑', '🌟'];
