
import React, { useState, useRef } from 'react';
import { CatState } from '../types.ts';

interface Props {
  cat: CatState;
  onFeed?: () => void;
  onRename?: (newName: string) => void;
  isReadOnly?: boolean;
}

const CuteCat: React.FC<{ status: string; outfit: string; isPetting: boolean }> = ({ status, outfit, isPetting }) => {
  const isHaggard = status === 'haggard';
  const isSleepy = status === 'sleepy';

  return (
    <svg viewBox="0 0 200 200" className={`w-full h-full transition-all duration-500 ${isPetting ? 'scale-110' : ''}`}>
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
          <feOffset dx="2" dy="2" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.2" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      <ellipse cx="100" cy="180" rx="60" ry="10" fill="#000" fillOpacity="0.05" className="animate-pulse" />

      <g filter="url(#shadow)" className="animate-bounce-slow">
        <path d="M50 70 L30 20 L80 50 Z" fill={isHaggard ? "#E5D5D8" : "#FFE0E6"} stroke="#5D534A" strokeWidth="3" strokeLinejoin="round" />
        <path d="M150 70 L170 20 L120 50 Z" fill={isHaggard ? "#E5D5D8" : "#FFE0E6"} stroke="#5D534A" strokeWidth="3" strokeLinejoin="round" />
        
        <path d="M40 100 Q40 40 100 40 Q160 40 160 100 Q160 170 100 170 Q40 170 40 100" fill={isHaggard ? "#F0F0F0" : "#FFF"} stroke="#5D534A" strokeWidth="4" />
        
        <ellipse cx="100" cy="120" rx="40" ry="30" fill={isHaggard ? "#E0E0E0" : "#FFF5F7"} />

        {!isHaggard && (
          <>
            <circle cx="65" cy="105" r="8" fill="#FFD1DC" opacity={isPetting || status === 'happy' ? "0.8" : "0.3"} />
            <circle cx="135" cy="105" r="8" fill="#FFD1DC" opacity={isPetting || status === 'happy' ? "0.8" : "0.3"} />
          </>
        )}

        {isSleepy || isHaggard ? (
           <g stroke="#5D534A" strokeWidth="3" fill="none">
             <path d="M60 100 Q70 105 80 100" />
             <path d="M120 100 Q130 105 140 100" />
             {isHaggard && <path d="M60 110 L80 110 M120 110 L140 110" strokeWidth="1" opacity="0.5" />}
           </g>
        ) : (
           <g>
             <circle cx="70" cy="95" r="5" fill="#5D534A" />
             <circle cx="130" cy="95" r="5" fill="#5D534A" />
           </g>
        )}

        <path 
          d={isHaggard ? "M90 120 Q100 110 110 120" : "M95 105 Q100 110 105 105 M100 105 L100 115 Q90 125 80 115 M100 115 Q110 125 120 115"} 
          fill="none" stroke="#5D534A" strokeWidth="2.5" strokeLinecap="round" 
        />

        <line x1="30" y1="100" x2="10" y2="95" stroke="#5D534A" strokeWidth="2" opacity="0.4" />
        <line x1="170" y1="100" x2="190" y2="95" stroke="#5D534A" strokeWidth="2" opacity="0.4" />
      </g>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
      `}</style>
    </svg>
  );
};

const CatCompanion: React.FC<Props> = ({ cat, onFeed, onRename, isReadOnly = false }) => {
  const [isPetting, setIsPetting] = useState(false);
  const purrAudioRef = useRef<HTMLAudioElement | null>(null);

  const handlePet = () => {
    setIsPetting(true);
    if (purrAudioRef.current) {
      purrAudioRef.current.currentTime = 0;
      purrAudioRef.current.play().catch(() => {});
    }
    setTimeout(() => setIsPetting(false), 800);
  };

  const performRename = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isReadOnly || !onRename) return;
    
    // 手机端震动反馈
    if (window.navigator.vibrate) window.navigator.vibrate(10);
    
    const newName = prompt('给猫咪起个新名字吧：', cat.name);
    if (newName !== null && newName.trim() !== "") {
      onRename(newName.trim());
    }
  };

  return (
    <div className="flex flex-col items-center py-6 space-y-8">
      <audio ref={purrAudioRef} src="https://actions.google.com/sounds/v1/animals/cat_purr.ogg" />

      <div className="relative w-64 h-64 flex items-center justify-center cursor-pointer" onClick={handlePet}>
        <CuteCat status={cat.status} outfit={cat.outfit} isPetting={isPetting} />
        {isPetting && <div className="absolute -top-4 right-8 text-4xl animate-bounce">💖</div>}
        {cat.status === 'haggard' && <div className="absolute top-10 left-10 text-xl animate-pulse opacity-50">💔</div>}
      </div>

      <div className="text-center w-full max-w-xs space-y-4">
        {/* 名字区域：单击即可修改名字，增加了触感和视觉反馈 */}
        <div 
          className="inline-block px-6 py-2 sketch-border bg-white mb-2 cursor-pointer select-none hover:bg-slate-50 active:scale-95 transition-all shadow-sm" 
          onClick={performRename}
          onTouchEnd={performRename}
          title="点击修改名字"
        >
          <h3 className="text-2xl font-hand pointer-events-none">{cat.name}</h3>
        </div>
        
        <div className="space-y-3 bg-white/50 p-4 sketch-border">
          <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>饱腹感 🥛</span>
            <span className={cat.hunger < 30 ? 'text-red-500 font-bold' : 'text-slate-600'}>{cat.hunger}%</span>
          </div>
          <div className="h-4 w-full bg-slate-100 sketch-border overflow-hidden p-0.5">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${cat.hunger < 30 ? 'bg-red-400' : 'bg-pink-300'}`} 
              style={{ width: `${cat.hunger}%` }} 
            />
          </div>
        </div>

        {!isReadOnly && (
          <button onClick={onFeed} className="w-full bg-[#FFB7C5] text-white py-5 sketch-border flex items-center justify-center gap-4 text-lg active:scale-95 transition-transform">
            <span className="text-2xl">🥛</span>
            <span>喂食 (✦50)</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CatCompanion;
