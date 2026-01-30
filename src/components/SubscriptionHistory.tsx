import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, 
  ChevronRight, 
  Package, 
  CreditCard, 
  Calendar,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Subscription {
  id: string;
  name: string;
  duration: string;
  startDate: Date;
  endDate: Date;
  status: 'active' | 'expired' | 'cancelled';
  price: number;
}

interface Payment {
  id: string;
  date: Date;
  amount: number;
  method: string;
  status: 'success' | 'failed' | 'pending';
  description: string;
}

// Mock data
const mockSubscriptions: Subscription[] = [
  {
    id: '1',
    name: 'Премиум',
    duration: '30 дней',
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    status: 'active',
    price: 299
  },
  {
    id: '2',
    name: 'Стандарт',
    duration: '30 дней',
    startDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: 'expired',
    price: 199
  },
  {
    id: '3',
    name: 'Пробный',
    duration: '7 дней',
    startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() - 38 * 24 * 60 * 60 * 1000),
    status: 'expired',
    price: 0
  }
];

const mockPayments: Payment[] = [
  {
    id: '1',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    amount: 299,
    method: 'Карта *4242',
    status: 'success',
    description: 'Оплата подписки Премиум'
  },
  {
    id: '2',
    date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
    amount: 199,
    method: 'Карта *4242',
    status: 'success',
    description: 'Оплата подписки Стандарт'
  },
  {
    id: '3',
    date: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
    amount: 199,
    method: 'Карта *1234',
    status: 'failed',
    description: 'Попытка оплаты'
  }
];

export const SubscriptionHistory: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-primary" />;
      case 'expired':
      case 'failed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'pending':
      case 'cancelled':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Активна';
      case 'expired': return 'Истекла';
      case 'cancelled': return 'Отменена';
      case 'success': return 'Успешно';
      case 'failed': return 'Ошибка';
      case 'pending': return 'В обработке';
      default: return status;
    }
  };

  return (
    <>
      <Button
        variant="glass"
        size="lg"
        className="w-full justify-between"
        onClick={() => setIsOpen(true)}
      >
        <span className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Подписки и история
        </span>
        <ChevronRight className="w-5 h-5" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 bg-background border-t border-border rounded-t-3xl max-h-[85vh] flex flex-col"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1.5 rounded-full bg-muted" />
              </div>

              {/* Header */}
              <div className="px-6 pb-4">
                <h2 className="text-xl font-bold text-foreground">История</h2>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="subscriptions" className="flex-1 flex flex-col overflow-hidden">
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
                  <TabsContent value="subscriptions" className="mt-0 space-y-3">
                    {mockSubscriptions.map((sub) => (
                      <div 
                        key={sub.id}
                        className="bg-card/50 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Package className="w-5 h-5 text-primary" />
                            <span className="font-semibold text-foreground">{sub.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {getStatusIcon(sub.status)}
                            <span className="text-sm text-muted-foreground">
                              {getStatusText(sub.status)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-muted-foreground">Период</p>
                            <p className="text-foreground">{sub.duration}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Стоимость</p>
                            <p className="text-foreground">
                              {sub.price === 0 ? 'Бесплатно' : `${sub.price} ₽`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(sub.startDate)} — {formatDate(sub.endDate)}
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="payments" className="mt-0 space-y-3">
                    {mockPayments.map((payment) => (
                      <div 
                        key={payment.id}
                        className="bg-card/50 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">
                            {payment.amount === 0 ? 'Бесплатно' : `${payment.amount} ₽`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {getStatusIcon(payment.status)}
                            <span className="text-sm text-muted-foreground">
                              {getStatusText(payment.status)}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">{payment.description}</p>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{payment.method}</span>
                          <span>{formatDate(payment.date)}</span>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </ScrollArea>
              </Tabs>

              {/* Close button */}
              <div className="p-6 pt-0">
                <Button
                  variant="glass"
                  size="lg"
                  className="w-full"
                  onClick={() => setIsOpen(false)}
                >
                  Закрыть
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
