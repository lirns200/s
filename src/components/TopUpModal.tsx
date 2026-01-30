import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Smartphone, Wallet, Tag, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface TopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTopUp: (amount: number) => void;
}

const PAYMENT_METHODS = [
  { id: 'sbp', name: 'СБП', icon: Smartphone },
];

const QUICK_AMOUNTS = [100, 300, 500, 1000];

export const TopUpModal: React.FC<TopUpModalProps> = ({ isOpen, onClose, onTopUp }) => {
  const [amount, setAmount] = useState<number>(100);
  const [promoCode, setPromoCode] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('sbp');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');

  const handleApplyPromo = () => {
    setPromoError('');
    const errors = [
      'Промокод не найден',
      'Лимит исчерпан',
      'Промокод просрочен'
    ];
    
    if (promoCode.toLowerCase() === 'белка10' || promoCode.toLowerCase() === 'belka10') {
      setPromoApplied(true);
      setPromoDiscount(10);
    } else if (promoCode.toLowerCase() === 'vpn20') {
      setPromoApplied(true);
      setPromoDiscount(20);
    } else {
      setPromoApplied(false);
      setPromoDiscount(0);
      setPromoError(errors[Math.floor(Math.random() * errors.length)]);
    }
  };

  const totalAmount = amount - (amount * promoDiscount / 100);

  const handleTopUp = () => {
    onTopUp(totalAmount);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal - Bottom Sheet */}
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
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none">
              <div className="w-12 h-1.5 rounded-full bg-muted" />
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6">
              {/* Header */}
              <div className="pb-4">
                <h2 className="text-xl font-bold text-foreground">Пополнение баланса</h2>
              </div>

              <div className="space-y-5">
                {/* Amount selection */}
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground">Сумма пополнения</label>
                <div className="grid grid-cols-4 gap-2">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setAmount(amt)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        amount === amt 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-card/50 text-foreground hover:bg-card'
                      }`}
                    >
                      {amt}₽
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="bg-card/50 border-border"
                  placeholder="Введите сумму"
                />
              </div>

              {/* Payment method */}
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground">Способ оплаты</label>
                <button
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/20 border border-primary/50"
                >
                  <Smartphone className="w-5 h-5 text-primary" />
                  <span className="text-foreground">СБП</span>
                  <CheckCircle className="w-4 h-4 text-primary ml-auto" />
                </button>
              </div>

              {/* Promo code */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Промокод (необязательно)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Введите промокод"
                    className="bg-card/50 border-border flex-1"
                  />
                  <Button
                    variant="glass"
                    onClick={handleApplyPromo}
                    disabled={!promoCode}
                  >
                    Применить
                  </Button>
                </div>
                {promoApplied && (
                  <motion.p
                    className="text-sm text-primary flex items-center gap-1"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Скидка {promoDiscount}% применена!
                  </motion.p>
                )}
                {promoError && (
                  <motion.p
                    className="text-sm text-destructive"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {promoError}
                  </motion.p>
                )}
              </div>

              {/* Total */}
              <div className="bg-card/30 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Сумма</span>
                  <span className="text-foreground">{amount}₽</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Скидка</span>
                    <span className="text-primary">-{(amount * promoDiscount / 100).toFixed(0)}₽</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-border/50">
                  <span className="text-foreground">Итого к зачислению</span>
                  <span className="text-primary">{totalAmount.toFixed(0)}₽</span>
                </div>
              </div>

              {/* Submit button */}
              <Button
                variant="connect"
                size="lg"
                className="w-full"
                onClick={handleTopUp}
              >
                Пополнить {totalAmount.toFixed(0)}₽
              </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
