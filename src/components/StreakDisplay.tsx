import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StreakDisplayProps {
  streak: number;
}

export const StreakDisplay: React.FC<StreakDisplayProps> = ({ streak }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setShowTooltip(!showTooltip)}
        className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full px-3 py-1.5 shadow-lg hover:scale-105 transition-transform"
      >
        <Flame className="w-4 h-4 text-white" />
        <span className="text-sm font-bold text-white">{streak}</span>
      </button>

      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-xl p-3 shadow-xl z-50"
          >
            <p className="text-xs text-muted-foreground text-center">
              Заходите каждый день, делайте 10,000 кликов и ваш огонёк улучшится и сохранится! 🔥
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
