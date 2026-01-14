
import { Difficulty, Operation } from './types';

export const DIFFICULTY_CONFIG = {
  [Difficulty.EASY]: {
    name: '10以内加减',
    range: 10,
    ops: [Operation.ADD, Operation.SUB],
    questionsCount: 10,
    color: 'bg-emerald-400',
    description: '适合一年级萌新'
  },
  [Difficulty.LEVEL_20]: {
    name: '20以内加减',
    range: 20,
    ops: [Operation.ADD, Operation.SUB],
    questionsCount: 12,
    color: 'bg-green-400',
    description: '进位退位小能手'
  },
  [Difficulty.LEVEL_50]: {
    name: '50以内加减',
    range: 50,
    ops: [Operation.ADD, Operation.SUB],
    questionsCount: 15,
    color: 'bg-teal-400',
    description: '运算能力大跳跃'
  },
  [Difficulty.MEDIUM]: {
    name: '100以内加减',
    range: 100,
    ops: [Operation.ADD, Operation.SUB],
    questionsCount: 15,
    color: 'bg-blue-400',
    description: '百位运算大挑战'
  },
  [Difficulty.HARD]: {
    name: '九九乘法表',
    range: 9, 
    ops: [Operation.MUL],
    questionsCount: 20,
    color: 'bg-orange-400',
    description: '背诵口诀变英雄'
  },
  [Difficulty.EXPERT]: {
    name: '100以内全能',
    range: 100,
    ops: [Operation.ADD, Operation.SUB, Operation.MUL, Operation.DIV],
    questionsCount: 20,
    color: 'bg-purple-400',
    description: '四则运算大满贯'
  }
};

export const ACHIEVEMENTS = [
  { id: 'first_win', name: '首胜勋章', icon: '🏆', description: '完成第一次练习' },
  { id: 'streak_10', name: '十连胜', icon: '🔥', description: '连续答对10题' },
  { id: 'speed_demon', name: '闪电侠', icon: '⚡', description: '平均每题用时小于3秒' },
];
