
import React, { useRef, useState, useEffect } from 'react';

interface Props {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
}

const HandwritingCanvas: React.FC<Props> = ({ onCapture, isProcessing }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    // Internal resolution scaled by DPR for sharpness
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2563eb'; // Blue 600
      ctx.lineWidth = 5;
      
      // Clean background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, rect.width, rect.height);
    }
  };

  useEffect(() => {
    // Small delay to let layout settle before initializing
    const t = setTimeout(initCanvas, 100);
    window.addEventListener('resize', initCanvas);
    return () => {
      window.removeEventListener('resize', initCanvas);
      clearTimeout(t);
    };
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    // Fixed: Always use client relative to element's bounding box for consistency
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (isProcessing) return;
    
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsDrawing(true);
    setHasContent(true);
    const { x, y } = getPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || isProcessing) return;
    const { x, y } = getPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Auto-recognize after 800ms of inactivity
    if (hasContent) {
      timerRef.current = setTimeout(() => {
        handleRecognize();
      }, 800);
    }
  };

  const clearCanvas = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      const rect = canvas.getBoundingClientRect();
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, rect.width, rect.height);
      setHasContent(false);
    }
  };

  const handleRecognize = () => {
    const canvas = canvasRef.current;
    if (canvas && hasContent && !isProcessing) {
      onCapture(canvas.toDataURL('image/png'));
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="relative border-4 border-dashed border-blue-200 rounded-3xl overflow-hidden bg-white h-48 sm:h-64 shadow-inner">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseOut={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full touch-none cursor-crosshair block"
          style={{ width: '100%', height: '100%' }}
        />
        
        {/* Helper UI Overlays */}
        {!hasContent && !isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30 select-none">
            <span className="text-xl font-kids text-blue-400">请在这里写下数字...</span>
          </div>
        )}
        {hasContent && !isDrawing && !isProcessing && (
          <div className="absolute top-2 right-4 text-[10px] text-blue-300 font-bold italic animate-pulse pointer-events-none">
            停止书写0.8秒后自动提交
          </div>
        )}
        {isProcessing && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[1px] z-10">
             <div className="flex flex-col items-center">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <span className="text-sm font-bold text-blue-600">AI 检查中...</span>
             </div>
          </div>
        )}
      </div>
      
      <div className="flex gap-4">
        <button
          onClick={clearCanvas}
          disabled={isProcessing}
          className="flex-1 py-3 px-6 bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold rounded-2xl transition-all disabled:opacity-50"
        >
          重写
        </button>
        <div className="flex-[2] flex items-center justify-center bg-blue-50 rounded-2xl border border-blue-100 text-blue-400 font-bold text-xs px-4 text-center">
          笔迹清晰识别更准哦 ✍️
        </div>
      </div>
    </div>
  );
};

export default HandwritingCanvas;
