
export enum Difficulty {
  EASY = 'EASY',         // 10以内加减
  LEVEL_20 = 'LEVEL_20', // 20以内加减
  LEVEL_50 = 'LEVEL_50', // 50以内加减
  MEDIUM = 'MEDIUM',     // 100以内加减
  HARD = 'HARD',         // 乘法口诀
  EXPERT = 'EXPERT',     // 混合进阶
  MISTAKES = 'MISTAKES'  // 错题练习模式
}

export enum Operation {
  ADD = '+',
  SUB = '-',
  MUL = '×',
  DIV = '÷'
}

export interface Question {
  id: string;
  num1: number;
  num2: number;
  op: Operation;
  answer: number;
}

export interface Mistake extends Question {
  timestamp: number;
}

export interface GameState {
  score: number;
  currentQuestionIndex: number;
  questions: Question[];
  isGameOver: boolean;
  difficulty: Difficulty;
  streak: number;
  startTime: number;
  timeSpent: number;
}

export interface AIFeedback {
  message: string;
  praise: string;
  suggestion: string;
}
