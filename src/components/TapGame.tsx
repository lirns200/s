import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, Gift, ShieldAlert, Trophy, Sparkles, Users } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';

interface TapGameProps {
  onComplete: (seconds: number) => void;
}

const MAX_DAILY_TAPS = 10000;
const REWARD_HOURS = 29; // 1 day 5 hours = 29 hours
const REWARD_SECONDS = REWARD_HOURS * 3600;
const MIN_TAP_INTERVAL = 80; // Minimum ms between taps (anti-autoclicker)
const PENALTY_THRESHOLD = 3; // How many fast taps before penalty
const PENALTY_DURATION = 2000; // 2 seconds penalty

export const TapGame: React.FC<TapGameProps> = ({ onComplete }) => {
  const [dailyTaps, setDailyTaps] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [fastTapCount, setFastTapCount] = useState(0);
  const [isPenalized, setIsPenalized] = useState(false);
  const [penaltyEndTime, setPenaltyEndTime] = useState(0);
  const [showTapEffect, setShowTapEffect] = useState(false);
  const [floatingNumbers, setFloatingNumbers] = useState<Array<{ id: number; x: number; y: number; value: string }>>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [streak, setStreak] = useState(0);
  const [completionTime, setCompletionTime] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Load daily taps from localStorage
  useEffect(() => {
    const today = new Date().toDateString();
    const savedData = localStorage.getItem('belka_tap_data');
    
    if (savedData) {
      const data = JSON.parse(savedData);
      if (data.date === today) {
        setDailyTaps(data.taps);
        setIsCompleted(data.completed || false);
        setStreak(data.streak || 0);
        setCompletionTime(data.completionTime || null);
      } else {
        // Check if it's the next day
        const lastDate = new Date(data.date);
        const todayDate = new Date(today);
        const diffTime = todayDate.getTime() - lastDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        let newStreak = data.streak || 0;
        if (diffDays === 1 && data.completed) {
          // Next day and completed yesterday - increase streak
          newStreak = newStreak + 1;
        } else if (diffDays > 1) {
          // Missed a day - reset streak
          newStreak = 0;
        }
        
        localStorage.setItem('belka_tap_data', JSON.stringify({ date: today, taps: 0, completed: false, streak: newStreak, completionTime: null }));
        setStreak(newStreak);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    const today = new Date().toDateString();
    localStorage.setItem('belka_tap_data', JSON.stringify({ 
      date: today, 
      taps: dailyTaps, 
      completed: isCompleted,
      streak: streak,
      completionTime: completionTime
    }));
  }, [dailyTaps, isCompleted, streak, completionTime]);

  // Timer countdown
  useEffect(() => {
    if (!isCompleted || !completionTime) return;
    
    const updateTimer = () => {
      const now = Date.now();
      const resetTime = completionTime + (10 * 60 * 60 * 1000); // 10 hours
      const diff = resetTime - now;
      
      if (diff <= 0) {
        setTimeRemaining('0ч 0м 0с');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(`${hours}ч ${minutes}м ${seconds}с`);
      }
    };
    
    updateTimer(); // Run immediately
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [isCompleted, completionTime]);

  // Check for completion
  useEffect(() => {
    if (dailyTaps >= MAX_DAILY_TAPS && !isCompleted) {
      setShowReward(true);
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [dailyTaps, isCompleted]);

  // Penalty countdown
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
    
    // Check if at max taps or completed
    if (dailyTaps >= MAX_DAILY_TAPS || isCompleted) return;
    
    // Check penalty
    if (isPenalized) return;
    
    // Anti-autoclicker check
    const timeSinceLastTap = now - lastTapTime;
    
    if (timeSinceLastTap < MIN_TAP_INTERVAL && lastTapTime > 0) {
      const newFastCount = fastTapCount + 1;
      setFastTapCount(newFastCount);
      
      if (newFastCount >= PENALTY_THRESHOLD) {
        setIsPenalized(true);
        setPenaltyEndTime(now + PENALTY_DURATION);
        return;
      }
      return; // Don't count fast tap
    }
    
    // Reset fast tap count if tap was slow enough
    if (timeSinceLastTap > MIN_TAP_INTERVAL * 2) {
      setFastTapCount(0);
    }
    
    setLastTapTime(now);
    
    // Count the tap
    const newTaps = dailyTaps + 1;
    setDailyTaps(newTaps);
    
    // Visual effects
    setShowTapEffect(true);
    setTimeout(() => setShowTapEffect(false), 150);
    
    // Get tap position for floating number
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
      
      const newFloating = {
        id: now,
        x,
        y,
        value: '+1'
      };
      
      setFloatingNumbers(prev => [...prev.slice(-5), newFloating]);
      
      setTimeout(() => {
        setFloatingNumbers(prev => prev.filter(f => f.id !== newFloating.id));
      }, 1000);
    }
  }, [dailyTaps, lastTapTime, fastTapCount, isPenalized, isCompleted]);

  const handleClaimReward = () => {
    const now = Date.now();
    setIsCompleted(true);
    setCompletionTime(now);
    setShowReward(false);
    onComplete(REWARD_SECONDS);
    
    // More confetti!
    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.5 }
    });
  };

  const progress = (dailyTaps / MAX_DAILY_TAPS) * 100;
  const penaltyRemaining = isPenalized ? Math.ceil((penaltyEndTime - Date.now()) / 1000) : 0;
  const remainingTaps = MAX_DAILY_TAPS - dailyTaps;

  return (
    <div className="h-full flex flex-col relative">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-bold text-foreground flex items-center justify-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Бесплатные дни
        </h3>
        <p className="text-sm text-muted-foreground">
          {isCompleted ? 'Награда получена! Приходи завтра 🎉' : 'Прокликай 10,000 тапов и получи бонус!'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="bg-card/50 rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-primary">{dailyTaps.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">тапов сегодня</div>
        </div>
        <div className="bg-card/50 rounded-xl p-3 text-center">
          {isCompleted ? (
            <>
              <div className="text-xs text-muted-foreground mb-1">через</div>
              <div className="text-xl font-bold text-primary">{timeRemaining || '10ч 0м 0с'}</div>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold text-primary">{remainingTaps.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">осталось</div>
            </>
          )}
        </div>
      </div>

      {/* Streak badge */}
      {streak > 0 && (
        <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-full px-3 py-1 flex items-center gap-1 shadow-lg">
          <Zap className="w-4 h-4 text-white" />
          <span className="text-sm font-bold text-white">{streak} 🔥</span>
        </div>
      )}

      {/* Tap Button */}
      <div className="flex-1 flex items-center justify-center pt-24">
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
          {/* Floating numbers */}
          <AnimatePresence>
            {floatingNumbers.map(({ id, x, y, value }) => (
              <motion.span
                key={id}
                className="absolute text-white font-bold text-2xl pointer-events-none drop-shadow-lg"
                initial={{ opacity: 1, x: x, y: y, scale: 1 }}
                animate={{ opacity: 0, y: y - 80, scale: 1.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                {value}
              </motion.span>
            ))}
          </AnimatePresence>
          
          {isPenalized ? (
            <div className="flex flex-col items-center gap-1">
              <ShieldAlert className="w-8 h-8" />
              <span className="text-sm">Пауза {penaltyRemaining}с</span>
            </div>
          ) : isCompleted ? (
            <div className="flex flex-col items-center gap-1">
              <Trophy className="w-10 h-10" />
              <span className="text-sm">Готово!</span>
            </div>
          ) : dailyTaps >= MAX_DAILY_TAPS ? (
            <div className="flex flex-col items-center gap-1">
              <Gift className="w-10 h-10" />
              <span className="text-sm">Забрать!</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <Zap className="w-10 h-10" />
              <span>ТАП!</span>
            </div>
          )}
          
          {/* Tap effect ring */}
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

      {/* Progress */}
      <div className="space-y-2 mt-4 mb-16">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Прогресс</span>
          <span className="text-primary font-medium">{dailyTaps.toLocaleString()} / {MAX_DAILY_TAPS.toLocaleString()}</span>
        </div>
        <Progress value={progress} className="h-3" />
        <p className="text-xs text-muted-foreground text-center">
          🎁 Награда: 1 день 5 часов подписки
        </p>
      </div>

      {/* Info */}
      <div className="bg-card/30 rounded-lg p-3 space-y-2">
        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Gift className="w-4 h-4 text-primary" />
          За 10,000 кликов вы получите 1 день 5 часов к подписке
        </p>
        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Приглашайте друзей и получайте по 3 часа за их 10,000 кликов
        </p>
      </div>

      {/* Reward modal */}
      <AnimatePresence>
        {showReward && (
          <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="glass-card p-8 text-center space-y-6 max-w-sm w-full"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <motion.div
                className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center"
                animate={{ 
                  boxShadow: ['0 0 20px rgba(251, 191, 36, 0.5)', '0 0 60px rgba(251, 191, 36, 0.8)', '0 0 20px rgba(251, 191, 36, 0.5)']
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Trophy className="w-12 h-12 text-white" />
              </motion.div>
              
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  🎉 Поздравляем!
                </h2>
                <p className="text-muted-foreground">
                  Ты прокликал 10,000 тапов!
                </p>
              </div>

              <div className="bg-primary/20 rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-1">Твоя награда</p>
                <p className="text-3xl font-bold text-primary flex items-center justify-center gap-2">
                  <Sparkles className="w-6 h-6" />
                  1 день 5 часов
                </p>
              </div>

              <Button
                variant="connect"
                size="xl"
                className="w-full"
                onClick={handleClaimReward}
              >
                <Gift className="w-6 h-6" />
                Забрать награду!
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
