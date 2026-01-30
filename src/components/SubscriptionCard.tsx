import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';

interface SubscriptionCardProps {
  endDate: Date;
  bonusSeconds: number;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({ endDate, bonusSeconds }) => {
  const [currentTime, setCurrentTime] = useState(Date.now());
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  const now = currentTime;
  const diff = endDate.getTime() - now;
  
  // Add bonus time
  const totalDiff = diff + (bonusSeconds * 1000);
  
  const isExpired = totalDiff <= 0;
  
  const days = Math.floor(totalDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((totalDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((totalDiff % (1000 * 60 * 60)) / (1000 * 60));

  const bonusDays = Math.floor(bonusSeconds / (24 * 3600));
  const bonusHours = Math.floor((bonusSeconds % (24 * 3600)) / 3600);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Подписка
        </h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          isExpired 
            ? 'bg-destructive/20 text-destructive' 
            : 'bg-primary/20 text-primary'
        }`}>
          {isExpired ? 'Истекла' : 'Активна'}
        </span>
      </div>

      {!isExpired ? (
        <>
          {/* Time remaining */}
          <div className="bg-gradient-to-br from-primary/10 to-orange-400/10 rounded-2xl p-4">
            <p className="text-sm text-muted-foreground mb-2 text-center">Осталось времени</p>
            <div className="flex justify-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{days}</div>
                <div className="text-xs text-muted-foreground">дней</div>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">:</div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{hours}</div>
                <div className="text-xs text-muted-foreground">часов</div>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">:</div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{minutes}</div>
                <div className="text-xs text-muted-foreground">минут</div>
              </div>
            </div>
          </div>

          {/* Bonus time */}
          {bonusSeconds > 0 && (
            <div className="bg-primary/10 rounded-lg p-3 space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  +{bonusDays > 0 ? `${bonusDays}д ` : ''}{bonusHours}ч бонус от тапов
                </span>
              </div>
              <p className="text-xs text-muted-foreground pl-6">
                Получено через 24 часа: {Math.floor(bonusSeconds / 3600)}ч {Math.floor((bonusSeconds % 3600) / 60)}м {bonusSeconds % 60}с
              </p>
            </div>
          )}

          {/* End date */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Дата окончания
            </span>
            <span className="text-foreground font-medium">
              {formatDate(new Date(endDate.getTime() + bonusSeconds * 1000))}
            </span>
          </div>
        </>
      ) : (
        <div className="text-center py-4">
          <p className="text-muted-foreground mb-4">
            Ваша подписка истекла. Продлите её, чтобы продолжить пользоваться VPN.
          </p>
        </div>
      )}
    </div>
  );
};
