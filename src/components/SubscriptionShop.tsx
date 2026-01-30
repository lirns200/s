import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Zap, Youtube, Shield, Globe, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
interface SubscriptionShopProps {
  balance: number;
  onPurchase: (days: number, price: number) => void;
}

// Pricing tiers with progressive discounts
const getPricePerDay = (days: number): number => {
  if (days >= 365) return 5; // Best deal
  if (days >= 180) return 6;
  if (days >= 90) return 7;
  if (days >= 60) return 8;
  if (days >= 30) return 9;
  return 10; // Base price
};
const getDiscountPercent = (days: number): number => {
  if (days >= 365) return 50;
  if (days >= 180) return 40;
  if (days >= 90) return 30;
  if (days >= 60) return 20;
  if (days >= 30) return 10;
  return 0;
};
const FEATURES = [{
  icon: Zap,
  text: 'Высокая скорость'
}, {
  icon: Globe,
  text: 'Работает в РФ'
}, {
  icon: Youtube,
  text: 'YouTube без рекламы'
}, {
  icon: Shield,
  text: 'Полная защита'
}];
export const SubscriptionShop: React.FC<SubscriptionShopProps> = ({
  balance,
  onPurchase
}) => {
  const [days, setDays] = useState(30);
  const pricePerDay = useMemo(() => getPricePerDay(days), [days]);
  const totalPrice = useMemo(() => days * pricePerDay, [days, pricePerDay]);
  const discount = useMemo(() => getDiscountPercent(days), [days]);
  const originalPrice = useMemo(() => days * 10, [days]);
  const savings = useMemo(() => originalPrice - totalPrice, [originalPrice, totalPrice]);
  const formatDuration = (d: number) => {
    if (d >= 365) return '1 год';
    if (d >= 30) {
      const months = Math.floor(d / 30);
      const remainingDays = d % 30;
      if (remainingDays === 0) {
        return `${months} ${months === 1 ? 'месяц' : months < 5 ? 'месяца' : 'месяцев'}`;
      }
      return `${months} мес. ${remainingDays} дн.`;
    }
    return `${d} ${d === 1 ? 'день' : d < 5 ? 'дня' : 'дней'}`;
  };
  const canAfford = balance >= totalPrice;
  const handlePurchase = () => {
    if (canAfford) {
      onPurchase(days, totalPrice);
    }
  };
  return <div className="glass-card p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
          <ShoppingCart className="w-4 h-4" />
          Продлить подписку
        </div>
        <h3 className="text-lg font-bold text-foreground">БелкаVPN Premium</h3>
      </div>

      {/* Features */}
      <div className="grid grid-cols-2 gap-3">
        {FEATURES.map((feature, index) => <motion.div key={index} className="flex items-center gap-2 bg-card/30 rounded-lg p-3" initial={{
        opacity: 0,
        x: -10
      }} animate={{
        opacity: 1,
        x: 0
      }} transition={{
        delay: index * 0.1
      }}>
            <feature.icon className="w-4 h-4 text-primary" />
            <span className="text-sm text-foreground">{feature.text}</span>
          </motion.div>)}
      </div>

      {/* Duration selector */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Срок подписки</span>
          <span className="text-lg font-bold text-primary">{formatDuration(days)}</span>
        </div>
        
        <Slider value={[days]} onValueChange={value => setDays(value[0])} min={1} max={365} step={1} className="w-full" />
        
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1 день</span>
          <span>1 год</span>
        </div>
      </div>

      {/* Pricing display */}
      <div className="bg-card/50 rounded-xl p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Цена за день</span>
          <div className="flex items-center gap-2">
            {discount > 0 && <span className="text-sm text-muted-foreground line-through">10₽</span>}
            <span className="text-foreground font-medium">{pricePerDay}₽</span>
          </div>
        </div>

        {discount > 0 && <motion.div className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary/20" initial={{
        scale: 0.9,
        opacity: 0
      }} animate={{
        scale: 1,
        opacity: 1
      }}>
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              Скидка {discount}% — экономия {savings}₽!
            </span>
          </motion.div>}

        <div className="flex justify-between items-center pt-2 border-t border-border/50">
          <span className="text-foreground font-medium">Итого</span>
          <div className="text-right">
            {discount > 0 && <span className="text-sm text-muted-foreground line-through block">
                {originalPrice}₽
              </span>}
            <span className="text-2xl font-bold text-primary">{totalPrice}₽</span>
          </div>
        </div>
      </div>

      {/* Balance check */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">Ваш баланс</span>
        <span className={canAfford ? 'text-primary font-medium' : 'text-destructive font-medium'}>
          {balance}₽
        </span>
      </div>

      {/* Purchase button */}
      <Button variant="connect" size="lg" className="w-full" onClick={handlePurchase} disabled={!canAfford}>
        {canAfford ? <>
            <Check className="w-5 h-5" />
            Купить подписку
          </> : <>
            <ShoppingCart className="w-5 h-5" />
            Недостаточно средств
          </>}
      </Button>

      {!canAfford && <p className="text-xs text-center text-muted-foreground">
          Пополните баланс на {totalPrice - balance}₽ для покупки
        </p>}

      {/* Pricing tiers hint */}
      
    </div>;
};