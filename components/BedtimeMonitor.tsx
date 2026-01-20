
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  stardust: number;
  onUpdateStardust: (val: number) => void;
  activeRingtone: string;
}

const STORAGE_KEY = 'luna_focus_timer_v2';
const GOAL_SECONDS = 300; 

const BedtimeMonitor: React.FC<Props> = ({ stardust, onUpdateStardust, activeRingtone }) => {
  const [isActive, setIsActive] = useState(false);
  const [isAlerting, setIsAlerting] = useState(false);
  const [elapsed, setElapsed] = useState(0); 
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  // 初始化检查
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { startAt, active } = JSON.parse(saved);
        if (active) {
          setIsActive(true);
          const diff = Math.floor((Date.now() - startAt) / 1000);
          if (diff >= GOAL_SECONDS) handleSuccess();
          else {
            setElapsed(diff);
            // 只要在页面内且未完成，就应该报警
            if (!document.hidden) setIsAlerting(true);
          }
        }
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const handleSuccess = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsActive(false);
    onUpdateStardust(100);
    alert("🌙 挑战成功！Luna 奖赏了你 100 ✦！");
    setElapsed(0);
    stopAlarm();
  };

  const stopAlarm = () => {
    setIsAlerting(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const playAlarm = () => {
    if (audioRef.current && isActive && !document.hidden) {
      setIsAlerting(true);
      audioRef.current.play().catch(err => console.error("播放失败:", err));
    }
  };

  // 核心逻辑：监听锁屏/切屏状态
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!isActive) return;

      if (document.hidden) {
        // 只有锁屏/切出浏览器，警报才会停
        stopAlarm();
      } else {
        // 回到浏览器，如果时间还没到，警报继续折磨用户
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const { startAt } = JSON.parse(saved);
          const currentElapsed = Math.floor((Date.now() - startAt) / 1000);
          if (currentElapsed < GOAL_SECONDS) {
            playAlarm();
          } else {
            handleSuccess();
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isActive]);

  // 定时轮询
  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    const check = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      try {
        const { startAt } = JSON.parse(saved);
        const currentElapsed = Math.floor((Date.now() - startAt) / 1000);
        setElapsed(currentElapsed);

        if (currentElapsed >= GOAL_SECONDS) {
          handleSuccess();
        } else if (!document.hidden) {
          // 在页面内且未到时间，确保警报在响
          setIsAlerting(true);
          if (audioRef.current && audioRef.current.paused) {
            audioRef.current.play().catch(() => {});
          }
        }
      } catch (e) {}
    };

    intervalRef.current = window.setInterval(check, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, activeRingtone]);

  const formatTime = (s: number) => {
    const rem = Math.max(0, GOAL_SECONDS - s);
    const m = Math.floor(rem / 60);
    const sc = rem % 60;
    return `${m}:${sc.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`sketch-border p-3 sm:p-8 relative overflow-hidden transition-all duration-700 ${isAlerting ? 'ring-[15px] ring-red-400 bg-red-50' : 'bg-white shadow-sm'}`}>
      <audio 
        ref={audioRef} 
        src={activeRingtone} 
        preload="auto" 
        loop 
        onError={() => {
          if (audioRef.current) audioRef.current.load();
        }}
      />
      
      <div className="flex flex-row items-center justify-between relative z-10 gap-2 w-full overflow-hidden">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-2xl font-hand text-slate-800 tracking-tighter leading-none whitespace-nowrap overflow-hidden text-ellipsis">睡前离线挑战</h3>
          <p className={`text-[8px] sm:text-[10px] font-black uppercase tracking-widest mt-1 truncate ${isAlerting ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
            {isAlerting ? '立即锁屏停掉声音！' : (isActive ? 'Luna 守望中...' : '5 分钟不看手机')}
          </p>
        </div>
        <button 
          onClick={(e) => {
            e.preventDefault();
            if(!isActive) {
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ startAt: Date.now(), active: true }));
              setIsActive(true);
              
              if (audioRef.current) {
                audioRef.current.load(); 
                audioRef.current.volume = 1.0;
                setTimeout(() => {
                  playAlarm();
                }, 100);
              }
            } else {
              if(confirm("确定放弃挑战吗？警报会继续直到时间结束或你锁屏。")) {
                localStorage.removeItem(STORAGE_KEY);
                setIsActive(false);
                setElapsed(0);
                stopAlarm();
              }
            }
          }}
          className={`px-3 py-2.5 sm:px-6 sm:py-4 sketch-border font-hand text-xs sm:text-lg transition-all active:scale-95 shadow-sm whitespace-nowrap shrink-0 ${
            isActive ? 'bg-red-50 text-red-400' : 'bg-[#FFB7C5] text-white'
          }`}
        >
          {isActive ? '放弃挑战' : '开始挑战'}
        </button>
      </div>

      <div className="flex flex-col items-center py-4 relative z-10">
        <div className={`w-20 h-20 sm:w-36 sm:h-36 sketch-border flex items-center justify-center text-4xl sm:text-6xl mb-4 transition-all duration-700 ${
          isAlerting ? 'bg-red-400 scale-105 rotate-6' : (isActive ? 'bg-indigo-50 shadow-inner' : 'bg-slate-50 opacity-40')
        }`}>
          {isAlerting ? '🤯' : (isActive ? '💤' : '🌙')}
        </div>

        <div className="text-center w-full">
          {isActive ? (
            <div className="space-y-2">
              <p className={`text-sm sm:text-xl font-hand ${isAlerting ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                {isAlerting ? '只有锁屏才能让警报停下！' : '保持锁屏状态直到时间结束：'}
              </p>
              <div className={`text-4xl sm:text-6xl font-hand bg-white sketch-border inline-block px-6 py-2 shadow-sm ${isAlerting ? 'text-red-500 border-red-500 border-4 animate-shake' : 'text-indigo-400'}`}>
                {formatTime(elapsed)}
              </div>
            </div>
          ) : (
            <div className="space-y-1 opacity-60">
              <p className="text-slate-400 font-hand text-xs italic tracking-tight">“如果你不锁屏，Luna就要大吵大闹了”</p>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px) rotate(-1deg); }
          75% { transform: translateX(5px) rotate(1deg); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default BedtimeMonitor;
