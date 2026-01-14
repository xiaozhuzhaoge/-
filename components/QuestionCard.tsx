
import React, { useState, useEffect, useRef } from 'react';
import { Question } from '../types';
import HandwritingCanvas from './HandwritingCanvas';
import { recognizeHandwriting } from '../services/geminiService';

interface Props {
  question: Question;
  onAnswer: (correct: boolean) => void;
  onHint: () => void;
}

const QuestionCard: React.FC<Props> = ({ question, onAnswer, onHint }) => {
  const [input, setInput] = useState('');
  const [isHandwriting, setIsHandwriting] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setInput('');
    if (!isHandwriting) {
      inputRef.current?.focus();
    }
  }, [question, isHandwriting]);

  // Automatic submission for keyboard mode
  useEffect(() => {
    if (!isHandwriting && input !== '') {
      if (timerRef.current) clearTimeout(timerRef.current);
      
      timerRef.current = setTimeout(() => {
        const userAnswer = parseInt(input);
        if (!isNaN(userAnswer)) {
          onAnswer(userAnswer === question.answer);
        }
      }, 1000); // 1 second delay for keyboard
    }
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [input, isHandwriting, question.answer, onAnswer]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    const userAnswer = parseInt(input);
    if (!isNaN(userAnswer)) {
      onAnswer(userAnswer === question.answer);
    }
  };

  const handleHandwritingCapture = async (base64: string) => {
    setIsProcessing(true);
    const recognizedNum = await recognizeHandwriting(base64);
    setIsProcessing(false);
    
    if (recognizedNum !== null) {
      setInput(recognizedNum.toString());
      // Small delay to show recognized number before feedback
      setTimeout(() => {
        onAnswer(recognizedNum === question.answer);
      }, 400);
    } else {
      console.log("Recognition failed or no number found");
      // Could show a subtle hint here instead of alert
    }
  };

  return (
    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-2xl border-4 border-yellow-300 transform transition-all">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-4xl sm:text-5xl font-kids text-blue-600 mb-2">
            {question.num1} {question.op} {question.num2} = ?
          </h2>
          <div className="flex space-x-2 mt-2">
            <button 
              onClick={() => setIsHandwriting(true)}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${isHandwriting ? 'bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-gray-50 text-gray-400'}`}
            >
              ✍️ 手写
            </button>
            <button 
              onClick={() => setIsHandwriting(false)}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${!isHandwriting ? 'bg-blue-100 text-blue-600 border border-blue-200' : 'bg-gray-50 text-gray-400'}`}
            >
              ⌨️ 键盘
            </button>
          </div>
        </div>
        
        <button 
          onClick={onHint}
          className="p-3 bg-yellow-50 text-yellow-500 rounded-2xl hover:bg-yellow-100 transition-colors shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.674a1 1 0 00.922-.617l.5-1.127A4.978 4.978 0 0017 11a5 5 0 10-10 0c0 1.614.786 3.07 2.015 4.024l.5 1.127a1 1 0 00.922.617zM12 22v-2" />
          </svg>
        </button>
      </div>

      {isHandwriting ? (
        <HandwritingCanvas 
          key={question.id} // Forces re-mount and clean canvas on new question
          onCapture={handleHandwritingCapture} 
          isProcessing={isProcessing} 
        />
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="number"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full text-4xl p-5 border-4 border-blue-100 rounded-3xl focus:border-blue-400 focus:outline-none transition-colors text-center font-kids"
              placeholder="?"
              autoFocus
            />
            {input !== '' && !isHandwriting && (
              <div className="absolute right-4 bottom-2 text-[10px] text-gray-300 font-bold italic animate-pulse">
                智能检查中...
              </div>
            )}
          </div>
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-10 py-5 rounded-3xl shadow-lg transform active:scale-95 transition-all text-2xl font-kids"
          >
            确定
          </button>
        </form>
      )}
      
      <div className="mt-8 flex justify-center space-x-3">
        <div className="w-3 h-3 rounded-full bg-red-200 animate-pulse"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-200 animate-pulse delay-75"></div>
        <div className="w-3 h-3 rounded-full bg-green-200 animate-pulse delay-150"></div>
      </div>
    </div>
  );
};

export default QuestionCard;
