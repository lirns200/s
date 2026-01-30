import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SquirrelIcon } from '@/components/SquirrelIcon';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { SubscriptionShop } from '@/components/SubscriptionShop';
import { VlessKeyDisplay } from '@/components/VlessKeyDisplay';
import { BalanceDisplay } from '@/components/BalanceDisplay';
import { StreakDisplay } from '@/components/StreakDisplay';
import { TopUpModal } from '@/components/TopUpModal';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';

const Shop = () => {
  const [balance, setBalance] = useState(0);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subscriptionEndDate, setSubscriptionEndDate] = useState<Date | null>(null); // null = no subscription
  const [totalBonusSeconds, setTotalBonusSeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  
  const generatedVlessKey = "vless://a1b2c3d4-e5f6-7890-abcd-ef1234567890@belka-vpn.server.com:443?encryption=none&security=tls&sni=belka-vpn.server.com&type=ws&host=belka-vpn.server.com&path=%2Fws#БелкаVPN";

  const hasActiveSubscription = subscriptionEndDate && subscriptionEndDate > new Date();

  const handleTopUp = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const handlePurchase = (days: number, price: number) => {
    if (balance >= price) {
      setBalance(prev => prev - price);
      if (subscriptionEndDate && subscriptionEndDate > new Date()) {
        // Extend existing subscription
        setSubscriptionEndDate(prev => new Date(prev!.getTime() + days * 24 * 60 * 60 * 1000));
      } else {
        // Create new subscription
        setSubscriptionEndDate(new Date(Date.now() + days * 24 * 60 * 60 * 1000));
      }
    }
  };

  const handleDeleteSubscription = () => {
    setSubscriptionEndDate(null);
    setTotalBonusSeconds(0);
    setIsDeleteDialogOpen(false);
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-4 flex items-center gap-3 border-b border-border/50"
      >
        <SquirrelIcon size={32} />
        <h1 className="text-lg font-bold text-gradient flex-1">Подписки</h1>
        <StreakDisplay streak={streak} />
        <BalanceDisplay balance={balance} onTopUp={() => setIsTopUpOpen(true)} />
      </motion.header>

      <motion.main 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex-1 p-2 sm:p-4 space-y-2 sm:space-y-4 overflow-y-auto"
      >
        <AnimatePresence mode="wait">
          {hasActiveSubscription ? (
            <motion.div
              key="subscription-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
              >
                <SubscriptionCard 
                  endDate={subscriptionEndDate!}
                  bonusSeconds={totalBonusSeconds}
                />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <VlessKeyDisplay vlessKey={generatedVlessKey} />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: hasActiveSubscription ? 0.3 : 0, duration: 0.4 }}
        >
          <SubscriptionShop balance={balance} onPurchase={handlePurchase} />
        </motion.div>

        {hasActiveSubscription && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="pt-4"
          >
            <Button
              variant="ghost"
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="w-4 h-4" />
              Удалить подписку
            </Button>
          </motion.div>
        )}
      </motion.main>

      <BottomNav />

      <TopUpModal 
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onTopUp={handleTopUp}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-card border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Точно удалить подписку?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Деньги на баланс возвращены не будут. Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-card border-border/50">Нет</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteSubscription}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Да
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Shop;
