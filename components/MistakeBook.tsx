
import React from 'react';
import { Mistake } from '../types';

interface Props {
  mistakes: Mistake[];
  onClose: () => void;
  onPractice: () => void;
  onClear: () => void;
}

const MistakeBook: React.FC<Props> = ({ mistakes, onClose, onPractice, onClear }) => {
  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-xl overflow-hidden border-t-8 border-orange-400 flex flex-col h-[90vh]">
        <div className="p-6 bg-orange-400 text-white flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-kids">📓 错题本</h2>
            <p className="text-orange-100 text-sm font-bold">勤加练习，查漏补缺</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white/20 rounded-full hover:bg-white/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {mistakes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="text-6xl opacity-20">🍃</div>
              <p className="text-gray-400 font-bold">暂无错题，你真是个天才数学家！</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {mistakes.map((m, idx) => (
                <div key={idx} className="bg-orange-50/50 border-2 border-orange-100 rounded-2xl p-4 flex justify-between items-center transform transition-all hover:scale-[1.02]">
                  <div>
                    <span className="text-2xl font-kids text-orange-600">
                      {m.num1} {m.op} {m.num2} = ?
                    </span>
                    <p className="text-xs text-orange-400 font-bold mt-1">
                      正确答案: <span className="text-lg text-orange-600">{m.answer}</span>
                    </p>
                  </div>
                  <div className="text-gray-300 text-xs font-bold">
                    {new Date(m.timestamp).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-gray-100 flex gap-4">
          <button 
            onClick={onClear}
            disabled={mistakes.length === 0}
            className="flex-1 py-4 border-2 border-orange-200 text-orange-400 rounded-2xl font-bold hover:bg-orange-50 disabled:opacity-30"
          >
            清空错题
          </button>
          <button 
            onClick={onPractice}
            disabled={mistakes.length === 0}
            className="flex-[2] py-4 bg-orange-500 text-white rounded-2xl font-bold shadow-lg hover:bg-orange-600 disabled:opacity-50"
          >
            消灭错题 (前10道)
          </button>
        </div>
      </div>
      
      <p className="mt-8 text-orange-300 font-bold text-sm">错题本只会保存在本设备哦 📱</p>
    </div>
  );
};

export default MistakeBook;
