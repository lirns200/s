import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SquirrelIcon } from '@/components/SquirrelIcon';
import { TapGame } from '@/components/TapGame';
import { BalanceDisplay } from '@/components/BalanceDisplay';
import { StreakDisplay } from '@/components/StreakDisplay';
import { TopUpModal } from '@/components/TopUpModal';
import { BottomNav } from '@/components/BottomNav';

const Index = () => {
  const [totalBonusSeconds, setTotalBonusSeconds] = useState(0);
  const [balance, setBalance] = useState(0);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  const handleTapComplete = (seconds: number) => {
    setTotalBonusSeconds(prev => prev + seconds);
  };

  const handleTopUp = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-4 flex items-center justify-center gap-3 border-b border-border/50"
      >
        <SquirrelIcon size={36} />
        <h1 className="text-xl font-bold text-gradient flex-1">БелкаVPN</h1>
        <StreakDisplay streak={streak} />
        <BalanceDisplay balance={balance} onTopUp={() => setIsTopUpOpen(true)} />
      </motion.header>

      <motion.main 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex-1 p-2 sm:p-4 flex flex-col overflow-hidden"
      >
        <TapGame onComplete={handleTapComplete} />
      </motion.main>

      <BottomNav />

      <TopUpModal 
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onTopUp={handleTopUp}
      />
    </div>
  );
};

export default Index;
