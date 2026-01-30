import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Gift, ShieldAlert, Trophy } from 'lucide-react';

interface TapButtonProps {
  onComplete: (seconds: number) => void;
}

const MAX_DAILY_TAPS = 10000;
const REWARD_SECONDS = 29 * 3600;
const MIN_TAP_INTERVAL = 80;
const PENALTY_THRESHOLD = 3;
const PENALTY_DURATION = 2000;

export const TapButton: React.FC<TapButtonProps> = ({ onComplete }) => {
  const [dailyTaps, setDailyTaps] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [fastTapCount, setFastTapCount] = useState(0);
  const [isPenalized, setIsPenalized] = useState(false);
  const [penaltyEndTime, setPenaltyEndTime] = useState(0);
  const [showTapEffect, setShowTapEffect] = useState(false);
  const [floatingNumbers, setFloatingNumbers] = useState<Array<{ id: number; x: number; y: number; value: string }>>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const today = new Date().toDateString();
    const savedData = localStorage.getItem('belka_tap_data');
    
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.date === today) {
        setDailyTaps(data.taps);
        setIsCompleted(data.completed || false);
      } else {
        localStorage.setItem('belka_tap_data', JSON.stringify({ date: today, taps: 0, completed: false }));
      }
    }
  }, []);

  useEffect(() => {
    const today = new Date().toDateString();
    localStorage.setItem('belka_tap_data', JSON.stringify({ 
      date: today, 
      taps: dailyTaps, 
      completed: isCompleted 
    }));
  }, [dailyTaps, isCompleted]);

  useEffect(() => {
    if (dailyTaps >= MAX_DAILY_TAPS && !isCompleted) {
      setIsCompleted(true);
      onComplete(REWARD_SECONDS);
    }
  }, [dailyTaps, isCompleted, onComplete]);

  useEffect(() => {
    if (isPenalized) {
      const interval = setInterval(() => {
        if (Date.now() >= penaltyEndTime) {
          setIsPenalized(false);
          setFastTapCount(0);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPenalized, penaltyEndTime]);

  const handleTap = useCallback((e: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const now = Date.now();
    
    if (dailyTaps >= MAX_DAILY_TAPS || isCompleted || isPenalized) return;
    
    const timeSinceLastTap = now - lastTapTime;
    
    if (timeSinceLastTap < MIN_TAP_INTERVAL && lastTapTime > 0) {
      const newFastCount = fastTapCount + 1;
      setFastTapCount(newFastCount);
      
      if (newFastCount >= PENALTY_THRESHOLD) {
        setIsPenalized(true);
        setPenaltyEndTime(now + PENALTY_DURATION);
        return;
      }
      return;
    }
    
    if (timeSinceLastTap > MIN_TAP_INTERVAL * 2) {
      setFastTapCount(0);
    }
    
    setLastTapTime(now);
    setDailyTaps(prev => prev + 1);
    
    setShowTapEffect(true);
    setTimeout(() => setShowTapEffect(false), 150);
    
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      let clientX, clientY;
      
      if ('touches' in e) {
        clientX = e.touches[0]?.clientX || rect.left + rect.width / 2;
        clientY = e.touches[0]?.clientY || rect.top + rect.height / 2;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      const newFloating = { id: now, x, y, value: '+1' };
      setFloatingNumbers(prev => [...prev.slice(-5), newFloating]);
      
      setTimeout(() => {
        setFloatingNumbers(prev => prev.filter(f => f.id !== newFloating.id));
      }, 1000);
    }
  }, [dailyTaps, lastTapTime, fastTapCount, isPenalized, isCompleted]);

  const penaltyRemaining = isPenalized ? Math.ceil((penaltyEndTime - Date.now()) / 1000) : 0;

  return (
    <div className="relative flex justify-center">
      <motion.button
        ref={buttonRef}
        className={`relative w-64 h-64 rounded-full font-bold text-2xl transition-all duration-200 ${
          isPenalized 
            ? 'bg-destructive/20 border-2 border-destructive/50 text-destructive cursor-not-allowed'
            : isCompleted
              ? 'bg-gradient-to-br from-green-500 to-emerald-400 text-white cursor-default'
              : dailyTaps >= MAX_DAILY_TAPS
                ? 'bg-gradient-to-br from-yellow-500 to-amber-400 text-white animate-pulse cursor-pointer'
                : 'bg-gradient-to-br from-primary to-orange-400 text-primary-foreground shadow-[0_0_30px_hsl(25_100%_50%/0.4)] hover:shadow-[0_0_50px_hsl(25_100%_50%/0.6)] active:scale-95'
        }`}
        onClick={handleTap}
        onTouchStart={handleTap}
        disabled={isPenalized || isCompleted}
        whileTap={!isPenalized && !isCompleted && dailyTaps < MAX_DAILY_TAPS ? { scale: 0.95 } : {}}
      >
        <AnimatePresence>
          {floatingNumbers.map(({ id, x, y, value }) => (
            <motion.span
              key={id}
              className="absolute text-white font-bold text-2xl pointer-events-none drop-shadow-lg"
              initial={{ opacity: 1, x: x - 10, y: y - 20, scale: 1 }}
              animate={{ opacity: 0, y: y - 60, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              {value}
            </motion.span>
          ))}
        </AnimatePresence>
        
        {isPenalized ? (
          <div className="flex flex-col items-center gap-2">
            <ShieldAlert className="w-12 h-12" />
            <span className="text-lg">Пауза {penaltyRemaining}с</span>
          </div>
        ) : isCompleted ? (
          <div className="flex flex-col items-center gap-2">
            <Trophy className="w-16 h-16" />
            <span className="text-lg">Готово!</span>
          </div>
        ) : dailyTaps >= MAX_DAILY_TAPS ? (
          <div className="flex flex-col items-center gap-2">
            <Gift className="w-16 h-16" />
            <span className="text-lg">Забрать!</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Zap className="w-16 h-16" />
            <span className="text-xl">ТАП!</span>
            <span className="text-sm opacity-80">{dailyTaps.toLocaleString()} / 10,000</span>
          </div>
        )}
        
        <AnimatePresence>
          {showTapEffect && (
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-white/50"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 1.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};
