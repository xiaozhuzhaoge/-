
import React, { useState, useEffect, useRef } from 'react';
import { Difficulty, Operation, Question, GameState, AIFeedback, Mistake } from './types';
import { DIFFICULTY_CONFIG } from './constants';
import { getAIFeedback, getMathHint } from './services/geminiService';
import QuestionCard from './components/QuestionCard';
import MistakeBook from './components/MistakeBook';

const generateQuestions = (difficulty: Difficulty): Question[] => {
  const config = DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG];
  if (!config) return [];
  
  const questions: Question[] = [];
  const range = config.range;
  
  for (let i = 0; i < config.questionsCount; i++) {
    const op = config.ops[Math.floor(Math.random() * config.ops.length)];
    let n1 = 0, n2 = 0, ans = 0;

    if (op === Operation.ADD) {
      n1 = Math.floor(Math.random() * range);
      n2 = Math.floor(Math.random() * (range - n1 + 1));
      ans = n1 + n2;
    } else if (op === Operation.SUB) {
      n1 = Math.floor(Math.random() * range) + 1;
      n2 = Math.floor(Math.random() * (n1 + 1));
      ans = n1 - n2;
    } else if (op === Operation.MUL) {
      const mulRange = difficulty === Difficulty.HARD ? 9 : Math.sqrt(range);
      n1 = Math.floor(Math.random() * mulRange) + 1;
      n2 = Math.floor(Math.random() * mulRange) + 1;
      ans = n1 * n2;
    } else if (op === Operation.DIV) {
      const mulRange = Math.sqrt(range);
      n2 = Math.floor(Math.random() * mulRange) + 1;
      ans = Math.floor(Math.random() * mulRange) + 1;
      n1 = n2 * ans;
    }

    questions.push({
      id: Math.random().toString(36).substr(2, 9),
      num1: n1,
      num2: n2,
      op: op as Operation,
      answer: ans
    });
  }
  return questions;
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showMistakes, setShowMistakes] = useState(false);
  const [mistakes, setMistakes] = useState<Mistake[]>(() => {
    const saved = localStorage.getItem('math_hero_mistakes');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [aiFeedback, setAiFeedback] = useState<AIFeedback | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [feedbackEffect, setFeedbackEffect] = useState<'correct' | 'wrong' | null>(null);

  const correctSfx = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3'));
  const wrongSfx = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3'));

  useEffect(() => {
    localStorage.setItem('math_hero_mistakes', JSON.stringify(mistakes));
  }, [mistakes]);

  const playAnswerFeedback = (isCorrect: boolean) => {
    if (isMuted) return;
    const sfx = isCorrect ? correctSfx.current : wrongSfx.current;
    sfx.currentTime = 0;
    sfx.play().catch(() => {});
    
    const phrases = isCorrect ? ['真棒！', '太厉害了！', '正确！'] : ['哦哦！', '加油！', '差一点！'];
    const utterance = new SpeechSynthesisUtterance(phrases[Math.floor(Math.random() * phrases.length)]);
    utterance.lang = 'zh-CN';
    window.speechSynthesis.speak(utterance);
  };

  const startGame = (difficulty: Difficulty) => {
    const questions = generateQuestions(difficulty);
    setGameState({
      score: 0,
      currentQuestionIndex: 0,
      questions,
      isGameOver: false,
      difficulty,
      streak: 0,
      startTime: Date.now(),
      timeSpent: 0
    });
    setAiFeedback(null);
    setHint(null);
    setShowMistakes(false);
  };

  const startMistakePractice = () => {
    if (mistakes.length === 0) return;
    const shuffled = [...mistakes].sort(() => 0.5 - Math.random()).slice(0, 10);
    setGameState({
      score: 0,
      currentQuestionIndex: 0,
      questions: shuffled,
      isGameOver: false,
      difficulty: Difficulty.MISTAKES,
      streak: 0,
      startTime: Date.now(),
      timeSpent: 0
    });
    setAiFeedback(null);
    setHint(null);
    setShowMistakes(false);
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (!gameState) return;

    const currentQ = gameState.questions[gameState.currentQuestionIndex];
    
    if (!isCorrect) {
      // Record mistake
      setMistakes(prev => {
        const alreadyExists = prev.find(m => m.num1 === currentQ.num1 && m.num2 === currentQ.num2 && m.op === currentQ.op);
        if (alreadyExists) return prev;
        return [{ ...currentQ, timestamp: Date.now() }, ...prev];
      });
    } else if (gameState.difficulty === Difficulty.MISTAKES) {
      // In mistake practice mode, remove correctly answered mistakes
      setMistakes(prev => prev.filter(m => m.num1 !== currentQ.num1 || m.num2 !== currentQ.num2 || m.op !== currentQ.op));
    }

    playAnswerFeedback(isCorrect);
    setFeedbackEffect(isCorrect ? 'correct' : 'wrong');
    
    setTimeout(() => {
      setFeedbackEffect(null);
      const nextIndex = gameState.currentQuestionIndex + 1;
      const isFinished = nextIndex >= gameState.questions.length;

      setGameState(prev => {
        if (!prev) return null;
        return {
          ...prev,
          score: isCorrect ? prev.score + 1 : prev.score,
          streak: isCorrect ? prev.streak + 1 : 0,
          currentQuestionIndex: nextIndex,
          isGameOver: isFinished,
          timeSpent: isFinished ? Date.now() - prev.startTime : prev.timeSpent
        };
      });
      setHint(null);
    }, 800);
  };

  const showHint = async () => {
    if (!gameState) return;
    const q = gameState.questions[gameState.currentQuestionIndex];
    setIsLoading(true);
    const result = await getMathHint(q.num1, q.num2, q.op);
    setHint(result);
    setIsLoading(false);
  };

  if (showMistakes) {
    return <MistakeBook 
      mistakes={mistakes} 
      onClose={() => setShowMistakes(false)} 
      onPractice={startMistakePractice}
      onClear={() => { if(confirm('确定要清空错题吗？')) setMistakes([]) }}
    />;
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bubble-bg flex flex-col items-center justify-center p-4">
        <div className="text-center mb-8">
          <h1 className="text-5xl sm:text-6xl font-kids text-blue-600 mb-4 drop-shadow-lg">萌动口算英雄</h1>
          <p className="text-gray-600 text-lg sm:text-xl font-bold">每日口算，大脑更强健！🚀</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((diff) => (
            <button
              key={diff}
              onClick={() => startGame(diff)}
              className={`${DIFFICULTY_CONFIG[diff].color} hover:opacity-90 text-white rounded-3xl p-6 shadow-xl transform transition-all hover:scale-105 group relative overflow-hidden`}
            >
              <h2 className="text-2xl font-kids text-left mb-1">{DIFFICULTY_CONFIG[diff].name}</h2>
              <p className="text-left text-white/80 text-sm font-bold">{DIFFICULTY_CONFIG[diff].description}</p>
            </button>
          ))}
          
          <button
            onClick={() => setShowMistakes(true)}
            className="md:col-span-2 bg-orange-500 hover:bg-orange-600 text-white rounded-3xl p-6 shadow-xl transform transition-all hover:scale-105 flex items-center justify-between group"
          >
            <div className="text-left">
              <h2 className="text-2xl font-kids mb-1">📓 我的错题本</h2>
              <p className="text-orange-100 text-sm font-bold">温故而知新，目前有 {mistakes.length} 道错题</p>
            </div>
            <div className="text-4xl group-hover:rotate-12 transition-transform">📖</div>
          </button>
        </div>

        <div className="mt-12 flex items-center space-x-12 opacity-60 font-bold text-gray-500">
           <button onClick={() => setIsMuted(!isMuted)} className="flex flex-col items-center">
             <span className="text-3xl mb-1">{isMuted ? '🔇' : '🔊'}</span>
             <span className="text-xs">静音模式</span>
           </button>
           <div className="flex flex-col items-center">
             <span className="text-3xl mb-1">🏆</span>
             <span className="text-xs">荣誉勋章</span>
           </div>
        </div>
      </div>
    );
  }

  if (gameState.isGameOver) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-[40px] shadow-2xl p-10 relative border-8 border-white">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-kids text-gray-800">冒险圆满完成!</h2>
            <div className="flex justify-center gap-4 mt-6">
              <div className="bg-blue-50 px-6 py-4 rounded-3xl">
                <p className="text-blue-500 font-bold uppercase tracking-wider text-xs">得分</p>
                <p className="text-3xl font-kids text-blue-700">{gameState.score} / {gameState.questions.length}</p>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-blue-500 animate-pulse font-bold">AI导师正在生成评价...</div>
          ) : aiFeedback && (
            <div className="bg-yellow-50 rounded-3xl p-6 border-2 border-yellow-200 mb-8">
              <h3 className="text-xl font-kids text-yellow-700 mb-2">导师寄语：</h3>
              <p className="text-gray-700 italic font-medium leading-relaxed">"{aiFeedback.message}"</p>
            </div>
          )}

          <div className="flex gap-4">
            <button onClick={() => setGameState(null)} className="flex-1 bg-gray-100 py-5 rounded-2xl font-bold text-gray-500">返回</button>
            <button 
              onClick={() => gameState.difficulty === Difficulty.MISTAKES ? startMistakePractice() : startGame(gameState.difficulty)} 
              className="flex-1 bg-blue-500 py-5 rounded-2xl font-bold text-white shadow-lg"
            >
              再练一次
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bubble-bg p-4 flex flex-col items-center">
      <div className="w-full max-w-3xl flex justify-between items-center bg-white rounded-2xl shadow-md p-4 mb-8 sticky top-4 z-10">
        <button onClick={() => setGameState(null)} className="text-gray-400 font-bold hover:text-blue-500">退出练习</button>
        <div className="flex space-x-6">
          <div className="text-center"><span className="text-xs text-gray-400 font-bold block">得分</span><span className="text-xl font-kids text-green-500">{gameState.score}</span></div>
          <div className="text-center"><span className="text-xs text-gray-400 font-bold block">进度</span><span className="text-xl font-kids text-blue-500">{gameState.currentQuestionIndex + 1}/{gameState.questions.length}</span></div>
        </div>
      </div>

      <div className="w-full max-w-xl relative">
        {feedbackEffect && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none text-9xl animate-ping">
            {feedbackEffect === 'correct' ? '✅' : '❌'}
          </div>
        )}
        <QuestionCard question={gameState.questions[gameState.currentQuestionIndex]} onAnswer={handleAnswer} onHint={showHint} />
        {hint && <div className="mt-8 bg-blue-50 rounded-2xl p-6 border-2 border-blue-100 text-blue-800 text-sm italic">{hint}</div>}
      </div>
    </div>
  );
};

export default App;
