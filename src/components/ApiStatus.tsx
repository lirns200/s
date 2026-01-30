import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ApiStatusProps {
  children: React.ReactNode;
}

export const ApiStatus: React.FC<ApiStatusProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [checking, setChecking] = useState(true);
  const [isTelegram, setIsTelegram] = useState(false);

  useEffect(() => {
    // Check if running in Telegram
    const isInTelegram = window.Telegram?.WebApp?.initData !== undefined;
    setIsTelegram(isInTelegram);

    const checkApi = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const response = await fetch(`${apiUrl}/api/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000),
        });
        setIsOnline(response.ok);
      } catch (error) {
        setIsOnline(false);
      } finally {
        setChecking(false);
      }
    };

    checkApi();
    const interval = setInterval(checkApi, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const openTelegramChannel = () => {
    window.open('https://t.me/Bellka_VPN', '_blank');
  };

  const openTelegramBot = () => {
    window.open('https://t.me/your_bot_username', '_blank');
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  // Show maintenance screen if API is offline
  if (!isOnline) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 max-w-md w-full text-center space-y-6"
        >
          <motion.div
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
            }}
            transition={{ 
              duration: 0.5,
              repeat: Infinity,
              repeatDelay: 2
            }}
          >
            <AlertTriangle className="w-20 h-20 text-yellow-500 mx-auto" />
          </motion.div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Технические работы
            </h2>
            <p className="text-muted-foreground">
              Сейчас ведутся технические работы.
              <br />
              Ожидайте новости в Telegram канале.
            </p>
          </div>

          <Button
            variant="connect"
            size="lg"
            className="w-full"
            onClick={openTelegramChannel}
          >
            <ExternalLink className="w-5 h-5" />
            Открыть канал Bellka_VPN
          </Button>

          <p className="text-xs text-muted-foreground">
            Приносим извинения за неудобства
          </p>
        </motion.div>
      </div>
    );
  }

  // Show "Telegram only" screen if not in Telegram
  if (!isTelegram) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 max-w-md w-full text-center space-y-6"
        >
          <div className="text-6xl mb-4">🐿️</div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              БелкаVPN
            </h2>
            <p className="text-muted-foreground">
              Доступ только через Telegram
            </p>
          </div>

          <div className="bg-card/30 rounded-lg p-4 text-sm text-muted-foreground text-left space-y-2">
            <p>• Быстрый и надежный VPN</p>
            <p>• Бесплатные дни за тапы</p>
            <p>• Бонусы за друзей</p>
          </div>

          <Button
            variant="connect"
            size="lg"
            className="w-full"
            onClick={openTelegramBot}
          >
            <ExternalLink className="w-5 h-5" />
            Открыть в Telegram
          </Button>

          <p className="text-xs text-muted-foreground">
            Приложение работает только в Telegram Mini App
          </p>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};
