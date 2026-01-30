import React, { useState } from 'react';
import { Button } from './ui/button';
import { Check, Copy, Shield } from 'lucide-react';

interface VlessKeyDisplayProps {
  vlessKey: string;
}

export const VlessKeyDisplay: React.FC<VlessKeyDisplayProps> = ({ vlessKey }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(vlessKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="w-full space-y-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center justify-center gap-2 text-primary mb-2">
        <Shield className="w-5 h-5" />
        <span className="text-sm font-medium">Ваш VLESS ключ готов</span>
      </div>
      
      <div className="glass-card p-4">
        <div className="vless-key text-muted-foreground">
          {vlessKey}
        </div>
      </div>
      
      <Button
        variant="connect"
        size="lg"
        className="w-full"
        onClick={handleCopy}
      >
        {copied ? (
          <>
            <Check className="w-5 h-5" />
            Скопировано!
          </>
        ) : (
          <>
            <Copy className="w-5 h-5" />
            Скопировать ключ
          </>
        )}
      </Button>
    </div>
  );
};
