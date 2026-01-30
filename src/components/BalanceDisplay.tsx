import React from 'react';
import { Plus, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';

interface BalanceDisplayProps {
  balance: number;
  onTopUp: () => void;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({ balance, onTopUp }) => {
  return (
    <motion.div
      className="flex items-center gap-2 bg-card/50 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <Wallet className="w-4 h-4 text-primary" />
      <span className="text-sm font-medium text-foreground">{balance}₽</span>
      <button
        onClick={onTopUp}
        className="w-6 h-6 rounded-full bg-primary flex items-center justify-center hover:bg-primary/80 transition-colors"
      >
        <Plus className="w-4 h-4 text-primary-foreground" />
      </button>
    </motion.div>
  );
};
