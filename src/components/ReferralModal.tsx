import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Users, Copy, Check, Gift, Clock, Share2 } from 'lucide-react';

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBonusEarned: (seconds: number) => void;
}

interface Referral {
  id: string;
  name: string;
  avatar: string;
  taps: number;
  completed: boolean;
  bonusClaimed: boolean;
}

const REFERRAL_BONUS_SECONDS = 3 * 3600; // 3 hours in seconds
const MAX_TAPS = 10000;

export const ReferralModal: React.FC<ReferralModalProps> = ({ isOpen, onClose, onBonusEarned }) => {
  const [copied, setCopied] = useState(false);
  
  // Mock referral link
  const referralCode = 'BELKA123';
  const referralLink = `https://belka.app/ref/${referralCode}`;
  
  // Mock referrals data - in real app this would come from backend
  const [referrals, setReferrals] = useState<Referral[]>([
    { id: '1', name: 'Алексей', avatar: 'А', taps: 10000, completed: true, bonusClaimed: true },
    { id: '2', name: 'Мария', avatar: 'М', taps: 7500, completed: false, bonusClaimed: false },
    { id: '3', name: 'Дмитрий', avatar: 'Д', taps: 10000, completed: true, bonusClaimed: false },
    { id: '4', name: 'Елена', avatar: 'Е', taps: 2300, completed: false, bonusClaimed: false },
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Belka VPN',
          text: 'Присоединяйся к Belka VPN! Быстрый VPN для России 🐿️',
          url: referralLink,
        });
      } catch (err) {
        console.error('Failed to share:', err);
      }
    } else {
      handleCopy();
    }
  };

  const handleClaimBonus = (referralId: string) => {
    setReferrals(prev => 
      prev.map(r => 
        r.id === referralId ? { ...r, bonusClaimed: true } : r
      )
    );
    onBonusEarned(REFERRAL_BONUS_SECONDS);
  };

  const completedReferrals = referrals.filter(r => r.completed).length;
  const pendingBonuses = referrals.filter(r => r.completed && !r.bonusClaimed).length;
  const totalBonusHours = referrals.filter(r => r.bonusClaimed).length * 3;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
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
                onClose();
              }
            }}
          >
            <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none">
              <div className="w-12 h-1.5 rounded-full bg-muted" />
            </div>

            <div className="px-6 pb-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Пригласить друга
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-card/50 rounded-xl p-3 text-center border border-border/30">
              <div className="text-xl font-bold text-primary">{referrals.length}</div>
              <div className="text-xs text-muted-foreground">Приглашено</div>
            </div>
            <div className="bg-card/50 rounded-xl p-3 text-center border border-border/30">
              <div className="text-xl font-bold text-green-500">{completedReferrals}</div>
              <div className="text-xs text-muted-foreground">Прошли</div>
            </div>
            <div className="bg-card/50 rounded-xl p-3 text-center border border-border/30">
              <div className="text-xl font-bold text-primary">{totalBonusHours}ч</div>
              <div className="text-xs text-muted-foreground">Получено</div>
            </div>
          </div>

          {/* Pending bonuses alert */}
          {pendingBonuses > 0 && (
            <div className="bg-primary/20 rounded-xl p-3 flex items-center gap-3">
              <Gift className="w-5 h-5 text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  Доступно бонусов: {pendingBonuses}
                </p>
                <p className="text-xs text-muted-foreground">
                  {pendingBonuses * 3} часов подписки
                </p>
              </div>
            </div>
          )}

          {/* Referral link */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Твоя ссылка для приглашения:</p>
            <div className="glass-card p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs text-foreground break-all font-mono">
                  {referralLink}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopy}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            <Button
              variant="connect"
              className="w-full"
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4" />
              Поделиться ссылкой
            </Button>
          </div>

          {/* How it works */}
          <div className="bg-card/30 rounded-xl p-3 space-y-2">
            <p className="text-sm font-medium text-foreground">Как это работает:</p>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs">1</span>
                Поделись ссылкой с друзьями
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs">2</span>
                Друг регистрируется и играет в тапалку
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs">3</span>
                Когда он накликает 10,000 тапов — ты получаешь 3 часа!
              </p>
            </div>
          </div>

          {/* Referrals list */}
          {referrals.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Твои друзья:</p>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--primary) / 0.5) transparent' }}>
                {referrals.map((referral) => (
                  <div 
                    key={referral.id}
                    className="glass-card p-3 rounded-xl flex items-center gap-3"
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/20 text-primary">
                        {referral.avatar}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {referral.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={(referral.taps / MAX_TAPS) * 100} 
                          className="h-1.5 flex-1"
                        />
                        <span className="text-xs text-muted-foreground shrink-0">
                          {Math.round((referral.taps / MAX_TAPS) * 100)}%
                        </span>
                      </div>
                    </div>

                    {referral.completed && !referral.bonusClaimed ? (
                      <Button
                        variant="connect"
                        size="sm"
                        onClick={() => handleClaimBonus(referral.id)}
                        className="shrink-0"
                      >
                        <Gift className="w-3 h-3" />
                        +3ч
                      </Button>
                    ) : referral.bonusClaimed ? (
                      <div className="flex items-center gap-1 text-green-500">
                        <Check className="w-4 h-4" />
                        <span className="text-xs">Получено</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">{referral.taps.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {referrals.length === 0 && (
            <div className="text-center py-6">
              <Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">
                Пока никого нет. Пригласи друзей!
              </p>
            </div>
          )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
