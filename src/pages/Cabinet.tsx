import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SquirrelIcon } from '@/components/SquirrelIcon';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { TapGame } from '@/components/TapGame';
import { SubscriptionHistory } from '@/components/SubscriptionHistory';
import { SubscriptionShop } from '@/components/SubscriptionShop';
import { TopUpModal } from '@/components/TopUpModal';
import { BalanceDisplay } from '@/components/BalanceDisplay';
import { KeysModal } from '@/components/KeysModal';
import { InstructionsListModal } from '@/components/InstructionsListModal';
import { ReferralModal } from '@/components/ReferralModal';
import { BottomNav } from '@/components/BottomNav';
import { 
  ArrowLeft, 
  Key,
  HelpCircle,
  BookOpen,
  Users
} from 'lucide-react';

const Cabinet = () => {
  const navigate = useNavigate();
  
  // Mock subscription end date (30 days from now)
  const [subscriptionEndDate, setSubscriptionEndDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const [totalBonusSeconds, setTotalBonusSeconds] = useState(0);
  const [balance, setBalance] = useState(150); // Mock balance
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isKeysOpen, setIsKeysOpen] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const [isReferralOpen, setIsReferralOpen] = useState(false);

  const handleTapComplete = (seconds: number) => {
    setTotalBonusSeconds(prev => prev + seconds);
  };

  const handleReferralBonus = (seconds: number) => {
    setTotalBonusSeconds(prev => prev + seconds);
  };

  const handleTopUp = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const handlePurchase = (days: number, price: number) => {
    if (balance >= price) {
      setBalance(prev => prev - price);
      // Add days to subscription
      setSubscriptionEndDate(prev => new Date(prev.getTime() + days * 24 * 60 * 60 * 1000));
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col pb-16">
      {/* Header */}
      <header className="p-4 flex items-center gap-3 border-b border-border/50">
        <SquirrelIcon size={32} />
        <h1 className="text-lg font-bold text-gradient flex-1">Личный кабинет</h1>
        
        {/* Balance in top right */}
        <BalanceDisplay balance={balance} onTopUp={() => setIsTopUpOpen(true)} />
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 space-y-4 overflow-y-auto">
        {/* Tap Game */}
        <TapGame onComplete={handleTapComplete} />

        {/* Action buttons */}
        <div className="space-y-3">
          <Button
            variant="connect"
            size="lg"
            className="w-full"
            onClick={() => setIsKeysOpen(true)}
          >
            <Key className="w-5 h-5" />
            Мои ключи
          </Button>

          <SubscriptionHistory />

          <Button
            variant="connect"
            size="lg"
            className="w-full"
            onClick={() => setIsReferralOpen(true)}
          >
            <Users className="w-5 h-5" />
            Пригласить друга
          </Button>

          <Button
            variant="glass"
            size="lg"
            className="w-full"
            onClick={() => setIsInstructionsOpen(true)}
          >
            <BookOpen className="w-5 h-5" />
            Инструкция
          </Button>

          <Button
            variant="glass"
            size="lg"
            className="w-full"
          >
            <HelpCircle className="w-5 h-5" />
            Поддержка
          </Button>
        </div>
      </main>

      <BottomNav />

      {/* Top Up Modal */}
      <TopUpModal 
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onTopUp={handleTopUp}
      />

      {/* Keys Modal */}
      <KeysModal 
        isOpen={isKeysOpen}
        onClose={() => setIsKeysOpen(false)}
      />

      {/* Instructions Modal */}
      <InstructionsListModal 
        isOpen={isInstructionsOpen}
        onClose={() => setIsInstructionsOpen(false)}
      />

      {/* Referral Modal */}
      <ReferralModal
        isOpen={isReferralOpen}
        onClose={() => setIsReferralOpen(false)}
        onBonusEarned={handleReferralBonus}
      />
    </div>
  );
};

export default Cabinet;
