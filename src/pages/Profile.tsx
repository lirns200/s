import React, { useState } from 'react';
import { SquirrelIcon } from '@/components/SquirrelIcon';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { InstructionsListModal } from '@/components/InstructionsListModal';
import { ReferralModal } from '@/components/ReferralModal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BalanceDisplay } from '@/components/BalanceDisplay';
import { StreakDisplay } from '@/components/StreakDisplay';
import { TopUpModal } from '@/components/TopUpModal';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen,
  HelpCircle,
  Users,
  CreditCard,
  Receipt,
  Package,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const navigate = useNavigate();
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const [isReferralOpen, setIsReferralOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [totalBonusSeconds, setTotalBonusSeconds] = useState(0);
  const [balance, setBalance] = useState(0);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [streak, setStreak] = useState(0);
  const [activeTab, setActiveTab] = useState('subscriptions');

  // Get Telegram user data
  const telegramUser = {
    firstName: window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Пользователь',
    lastName: window.Telegram?.WebApp?.initDataUnsafe?.user?.last_name || '',
    username: window.Telegram?.WebApp?.initDataUnsafe?.user?.username ? `@${window.Telegram.WebApp.initDataUnsafe.user.username}` : '',
    photoUrl: '',
  };

  const handleReferralBonus = (seconds: number) => {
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
        className="p-4 flex items-center gap-3 border-b border-border/50"
      >
        <SquirrelIcon size={32} />
        <h1 className="text-lg font-bold text-gradient flex-1">Профиль</h1>
        <StreakDisplay streak={streak} />
        <BalanceDisplay balance={balance} onTopUp={() => setIsTopUpOpen(true)} />
      </motion.header>

      <motion.main 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex-1 p-2 sm:p-4 space-y-2 sm:space-y-4 overflow-y-auto"
      >
        <div className="glass-card p-6 text-center space-y-4">
          <Avatar className="w-20 h-20 mx-auto">
            <AvatarImage src={telegramUser.photoUrl} />
            <AvatarFallback className="bg-primary/20 text-primary text-2xl">
              {telegramUser.firstName[0]}{telegramUser.lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {telegramUser.firstName} {telegramUser.lastName}
            </h2>
            <p className="text-sm text-muted-foreground">{telegramUser.username}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="glass"
            size="lg"
            className="w-full flex-col h-24 gap-2"
            onClick={() => setIsHistoryOpen(true)}
          >
            <Receipt className="w-6 h-6" />
            <span className="text-sm">История</span>
          </Button>

          <Button
            variant="glass"
            size="lg"
            className="w-full flex-col h-24 gap-2"
          >
            <HelpCircle className="w-6 h-6" />
            <span className="text-sm">Поддержка</span>
          </Button>

          <Button
            variant="glass"
            size="lg"
            className="w-full flex-col h-24 gap-2"
            onClick={() => setIsReferralOpen(true)}
          >
            <Users className="w-6 h-6" />
            <span className="text-sm">Пригласить друга</span>
          </Button>

          <Button
            variant="glass"
            size="lg"
            className="w-full flex-col h-24 gap-2"
            onClick={() => setIsInstructionsOpen(true)}
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-sm">Инструкция</span>
          </Button>
        </div>
      </motion.main>

      <BottomNav />

      <InstructionsListModal 
        isOpen={isInstructionsOpen}
        onClose={() => setIsInstructionsOpen(false)}
      />

      <ReferralModal
        isOpen={isReferralOpen}
        onClose={() => setIsReferralOpen(false)}
        onBonusEarned={handleReferralBonus}
      />

      <TopUpModal 
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onTopUp={handleTopUp}
      />

      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
            />

            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 bg-background border-t border-border rounded-t-3xl max-h-[85vh] flex flex-col"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.5 }}
              onDrag={(_, info) => {
                if (info.offset.y < 0) info.offset.y = 0;
              }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) {
                  setIsHistoryOpen(false);
                }
              }}
            >
              <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none">
                <div className="w-12 h-1.5 rounded-full bg-muted" />
              </div>

              <div className="px-6 pb-4">
                <h2 className="text-xl font-bold text-foreground">История</h2>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                <TabsList className="mx-6 mb-4">
                  <TabsTrigger value="subscriptions" className="flex-1 gap-2">
                    <Package className="w-4 h-4" />
                    Подписки
                  </TabsTrigger>
                  <TabsTrigger value="payments" className="flex-1 gap-2">
                    <CreditCard className="w-4 h-4" />
                    Платежи
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="flex-1 px-6 pb-6">
                  <AnimatePresence mode="wait">
                    {activeTab === 'subscriptions' && (
                      <TabsContent value="subscriptions" className="mt-0">
                        <motion.div 
                          key="subscriptions"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.3 }}
                          className="text-center py-8 text-muted-foreground"
                        >
                          <p>Пока нет подписок</p>
                        </motion.div>
                      </TabsContent>
                    )}

                    {activeTab === 'payments' && (
                      <TabsContent value="payments" className="mt-0">
                        <motion.div
                          key="payments"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.3 }}
                          className="text-center py-8 text-muted-foreground"
                        >
                          <p>Пока нет платежей</p>
                        </motion.div>
                      </TabsContent>
                    )}
                  </AnimatePresence>
                </ScrollArea>
              </Tabs>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
